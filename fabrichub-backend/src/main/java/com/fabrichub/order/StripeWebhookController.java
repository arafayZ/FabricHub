package com.fabrichub.order;

import com.stripe.Stripe;
import com.stripe.model.Event;
import com.stripe.model.PaymentIntent;
import com.stripe.net.RequestOptions;
import com.stripe.net.Webhook;
import com.stripe.param.PaymentIntentRetrieveParams;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/webhooks")
public class StripeWebhookController {

    @Value("${stripe.webhook.secret}")
    private String webhookSecret;

    @Value("${stripe.api.key}")
    private String stripeApiKey;

    private final OrderService orderService;

    public StripeWebhookController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/stripe")
    public ResponseEntity<String> handleStripeWebhook(
            @RequestBody String payload,
            @RequestHeader("Stripe-Signature") String sigHeader) {
        try {
            Event event = Webhook.constructEvent(payload, sigHeader, webhookSecret);
            System.out.println("WEBHOOK RECEIVED: " + event.getType());

            if ("payment_intent.succeeded".equals(event.getType())) {
                PaymentIntent intent = (PaymentIntent) event.getDataObjectDeserializer()
                        .getObject().orElse(null);

                String intentId = null;
                if (intent != null && intent.getId() != null) {
                    intentId = intent.getId();
                } else {
                    String raw = event.getDataObjectDeserializer().getRawJson();
                    if (raw != null && raw.contains("\"id\"")) {
                        int start = raw.indexOf("\"id\"") + 5;
                        start = raw.indexOf("\"", start) + 1;
                        int end = raw.indexOf("\"", start);
                        intentId = raw.substring(start, end);
                    }
                }

                if (intentId != null) {
                    Stripe.apiKey = stripeApiKey;

                    // Stripe API se expand ke saath retrieve
                    PaymentIntentRetrieveParams params = PaymentIntentRetrieveParams.builder()
                            .addExpand("latest_charge.payment_method_details")
                            .build();

                    PaymentIntent full = PaymentIntent.retrieve(intentId, params, (RequestOptions) null);

                    String orderId = full.getMetadata() != null ? full.getMetadata().get("orderId") : null;

                    String cardBrand = null;
                    String cardLast4 = null;
                    try {
                        if (full.getLatestChargeObject() != null
                                && full.getLatestChargeObject().getPaymentMethodDetails() != null
                                && full.getLatestChargeObject().getPaymentMethodDetails().getCard() != null) {
                            var card = full.getLatestChargeObject().getPaymentMethodDetails().getCard();
                            cardBrand = card.getBrand();
                            cardLast4 = card.getLast4();
                        }
                    } catch (Exception e) {
                        System.out.println("Card info error: " + e.getMessage());
                    }

                    System.out.println("Webhook orderId: " + orderId + ", intentId: " + intentId
                            + ", cardBrand: " + cardBrand + ", cardLast4: " + cardLast4);

                    if (orderId != null) {
                        orderService.markOrderAsPaid(orderId, intentId, cardBrand, cardLast4);
                        System.out.println("Marked PAID: " + orderId);
                    }
                }
            }
            return ResponseEntity.ok("success");
        } catch (Exception e) {
            System.out.println("WEBHOOK ERROR: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Webhook error: " + e.getMessage());
        }
    }
}