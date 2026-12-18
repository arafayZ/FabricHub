package com.fabrichub.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.Map;

/** Checkout se aya hua order. Price server khud calculate karta hai (client par bharosa nahi). */
public record CreateOrderRequest(
        @NotBlank(message = "Please enter your name") @Size(max = 100) String name,
        @NotBlank(message = "Please enter your phone number")
        @Pattern(regexp = "^[+\\d][\\d\\s-]{8,}$", message = "Please enter a valid phone number.") String phone,
        @NotBlank(message = "Please enter your address") @Size(max = 255) String address,
        @NotBlank(message = "Please enter your city") @Size(max = 100) String city,
        @NotBlank(message = "Please choose a province") @Size(max = 100) String province,
        @NotBlank(message = "Please choose a payment method") String pay,
        @Size(max = 500, message = "Order notes are too long (max 500 characters)") String notes,
        @NotEmpty(message = "Your bag is empty") @Valid List<Item> items) {

    /**
     * stitched=false: sirf fabric.
     * stitched=true: size = S, M, L, XL ya CUSTOM; CUSTOM ho to measurements (inches) bhejein.
     */
    public record Item(@Min(value = 1, message = "Invalid product") int productId,
                       @Min(value = 1, message = "Quantity must be at least 1")
                       @Max(value = 50, message = "Quantity is too large") int qty,
                       boolean stitched,
                       String size,
                       Map<String, Double> measurements) {
    }
}
