package com.fabrichub.order;

import com.fabrichub.common.ApiException;
import com.fabrichub.product.Product;
import com.fabrichub.product.ProductRepository;
import com.fabrichub.security.AuthUser;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class OrderService {

    private static final Set<String> PAYMENTS = Set.of("Cash on delivery", "Debit / credit card");
    private static final Set<String> SIZES = Set.of("S", "M", "L", "XL", "CUSTOM");

    private final CustomerOrderRepository orders;
    private final ProductRepository products;
    private final EmailService emailService;
    private final long freeShippingFrom;
    private final long shippingFee;
    private final SecureRandom random = new SecureRandom();

    public OrderService(CustomerOrderRepository orders, ProductRepository products,
                        EmailService emailService,
                        @Value("${fabrichub.free-shipping-from:25000}") long freeShippingFrom,
                        @Value("${fabrichub.shipping-fee:500}") long shippingFee) {
        this.orders = orders;
        this.products = products;
        this.emailService = emailService;
        this.freeShippingFrom = freeShippingFrom;
        this.shippingFee = shippingFee;
    }

    @Transactional
    public OrderDto create(AuthUser user, CreateOrderRequest req) {
        if (!PAYMENTS.contains(req.pay())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please choose a valid payment method");
        }

        List<OrderLine> lines = new ArrayList<>();
        long subtotal = 0;
        boolean anyStitching = false;
        for (CreateOrderRequest.Item item : req.items()) {
            Product p = products.lockById(item.productId()).orElse(null);
            if (p == null || !p.isActive()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "A product in your bag is no longer available");
            }
            if (p.getStock() < item.qty()) {
                String msg = p.getStock() <= 0 ? p.getName() + " is out of stock"
                        : "Only " + p.getStock() + " left of " + p.getName();
                throw new ApiException(HttpStatus.BAD_REQUEST, msg);
            }

            String size = "";
            String measurements = "";
            long unit = p.getPrice();
            long costUnit = p.getCostPrice();
            if (item.stitched()) {
                if (!p.isStitchable()) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "Stitching is not available for " + p.getName());
                }
                size = item.size() == null ? "" : item.size().trim().toUpperCase(Locale.ROOT);
                if (!SIZES.contains(size)) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "Please choose a size (S, M, L, XL) or custom measurements");
                }
                if (size.equals("CUSTOM")) {
                    measurements = Measurements.format(p.getGender(), item.measurements());
                }
                unit += p.getStitchingCharge();
                costUnit += p.getStitchingCost();
                anyStitching = true;
            }

            p.setStock(p.getStock() - item.qty());
            products.save(p);
            lines.add(new OrderLine(p.getId(), p.getName(), item.stitched(), size, measurements, unit, costUnit, item.qty()));
            subtotal += unit * item.qty();
        }
        long shipping = subtotal >= freeShippingFrom ? 0 : shippingFee;

        CustomerOrder o = new CustomerOrder();
        o.setId(newId());
        o.setUserId(user.id());
        o.setEmail(user.email());
        o.setCustomer(req.name().trim());
        o.setPhone(req.phone().trim());
        o.setAddress(req.address().trim());
        o.setCity(req.city().trim());
        o.setProvince(req.province().trim());
        o.setPay(req.pay());
        o.setNotes(req.notes() == null ? "" : req.notes().trim());
        o.setItems(lines);
        o.setHasStitching(anyStitching);
        o.setShipping(shipping);
        o.setTotal(subtotal + shipping);
        o.setStatus(0);
        o.setCreatedAt(Instant.now());

        // Payment status set karein
        if ("Cash on delivery".equals(o.getPay())) {
            o.setPaymentStatus("COD");
        } else {
            o.setPaymentStatus("PENDING");
        }

        CustomerOrder saved = orders.save(o);

        // ✅ Email sirf COD ke liye yahan bhejein.
        // Card payment ki email webhook (markOrderAsPaid) se jayegi.
        if ("Cash on delivery".equals(o.getPay())) {
            emailService.sendOrderConfirmation(saved);
        }

        return OrderDto.from(saved);
    }

    // ==================== STRIPE METHODS ====================

    // Order ka total PKR * 100 (paisa) mein return karta hai
    public long getOrderTotalInPaisa(String orderId) {
        CustomerOrder order = orders.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
        return order.getTotal() * 100;
    }

    // PaymentIntent ID ko order ke saath save karta hai (create-intent ke waqt)
    @Transactional
    public void attachPaymentIntent(String orderId, String paymentIntentId) {
        CustomerOrder order = orders.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
        order.setPaymentIntentId(paymentIntentId);
        orders.save(order);
    }

    // Payment successful hone par order ko PAID mark karta hai (webhook se)
    @Transactional
    public void markOrderAsPaid(String orderId, String paymentIntentId, String cardBrand, String cardLast4) {
        CustomerOrder order = orders.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
        order.setStatus(1); // Status 1 = Confirmed / Paid
        order.setPaymentStatus("PAID");
        order.setPaymentIntentId(paymentIntentId);
        order.setPaidAt(Instant.now());
        if (cardBrand != null) order.setCardBrand(cardBrand);
        if (cardLast4 != null) order.setCardLast4(cardLast4);
        orders.save(order);

        // ✅ Payment confirm hone ke baad email bhejein
        emailService.sendOrderConfirmation(order);
    }

    // ========================================================

    private String newId() {
        for (int i = 0; i < 30; i++) {
            String id = "FH-" + (1000 + random.nextInt(9000));
            if (!orders.existsById(id)) return id;
        }
        return "FH-" + System.currentTimeMillis();
    }
}