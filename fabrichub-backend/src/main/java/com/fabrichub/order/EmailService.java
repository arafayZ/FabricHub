package com.fabrichub.order;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.text.NumberFormat;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class EmailService {

    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    private final ObjectMapper json = new ObjectMapper();
    private final String apiKey;
    private final String from;

    public EmailService(@Value("${BREVO_API_KEY:}") String apiKey,
                        @Value("${fabrichub.mail-from:${spring.mail.username:}}") String from) {
        this.apiKey = apiKey;
        this.from = from;
    }

    @Async
    public void sendOrderConfirmation(CustomerOrder order) {
        System.out.println("=== EMAIL ATTEMPT for order: " + order.getId() + " to: " + order.getEmail() + " ===");

        if (order.getEmail() == null || order.getEmail().isBlank() || from == null || from.isBlank()) {
            System.out.println("=== EMAIL SKIPPED: email or from address is blank ===");
            return;
        }
        try {
            StringBuilder linesHtml = new StringBuilder();
            for (OrderLine l : order.getItems()) {
                String desc = l.isStitched()
                        ? (l.getSize().equalsIgnoreCase("CUSTOM") ? "Stitched · custom measurements" : "Stitched · size " + l.getSize())
                        : "Unstitched fabric";
                long lineTotal = l.getUnit() * l.getQty();
                linesHtml.append("<tr>")
                        .append("<td style='padding:6px 0;'>").append(l.getName())
                        .append("<br><span style='color:#777;font-size:12px;'>").append(desc).append("</span></td>")
                        .append("<td style='text-align:right;padding:6px 0;'>x").append(l.getQty()).append("</td>")
                        .append("<td style='text-align:right;padding:6px 0;'>PKR ")
                        .append(NumberFormat.getNumberInstance(Locale.US).format(lineTotal)).append("</td>")
                        .append("</tr>");
            }

            String totalFormatted = NumberFormat.getNumberInstance(Locale.US).format(order.getTotal());

            String html = """
                <div style="font-family: Georgia, serif; max-width: 600px; margin: auto; color: #222;">
                  <h2 style="border-bottom: 1px solid #ddd; padding-bottom: 12px;">Thank you for shopping with FabricHub</h2>
                  <p>Hi %s,</p>
                  <p>Your order <b>#%s</b> has been confirmed. Here is your summary:</p>
                  <table style="width:100%%; border-collapse:collapse; margin: 16px 0;">
                    %s
                    <tr style="border-top:1px solid #ddd; font-weight:bold;">
                      <td style="padding-top:10px;">Total</td>
                      <td></td>
                      <td style="text-align:right; padding-top:10px;">PKR %s</td>
                    </tr>
                  </table>
                  <p><b>Delivery address:</b><br>%s, %s, %s</p>
                  <p><b>Payment method:</b> %s</p>
                  <p style="margin-top:24px; color:#666; font-size:13px;">
                    Complimentary shipping on atelier orders over PKR 25,000.<br>
                    — FabricHub Atelier
                  </p>
                </div>
                """.formatted(
                    order.getCustomer(),
                    order.getId(),
                    linesHtml.toString(),
                    totalFormatted,
                    order.getAddress(), order.getCity(), order.getProvince(),
                    order.getPay()
            );

            // Render free plan SMTP block karta hai, is liye Brevo ki HTTPS API
            String body = json.writeValueAsString(Map.of(
                    "sender", Map.of("name", "FabricHub Atelier", "email", from),
                    "to", List.of(Map.of("email", order.getEmail())),
                    "subject", "Order Confirmed #" + order.getId() + " — FabricHub",
                    "htmlContent", html));

            HttpRequest req = HttpRequest.newBuilder(URI.create("https://api.brevo.com/v3/smtp/email"))
                    .timeout(Duration.ofSeconds(20))
                    .header("api-key", apiKey)
                    .header("content-type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();

            HttpResponse<String> res = http.send(req, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() >= 300) {
                throw new IllegalStateException("Brevo " + res.statusCode() + ": " + res.body());
            }
            System.out.println("=== EMAIL SENT for order: " + order.getId() + " ===");

        } catch (Exception e) {
            System.err.println("=== EMAIL FAILED for " + order.getId() + " ===");
            System.err.println("Error: " + e.getMessage());
            e.printStackTrace();
        }
    }
}