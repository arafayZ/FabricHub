package com.fabrichub.product;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

/** Naya product banane ya edit karne ke liye (owner). */
public record ProductRequest(
        @NotBlank(message = "Enter a product name") @Size(max = 150) String name,
        @NotBlank(message = "Choose women or men") String gender,
        @NotBlank(message = "Enter the fabric type") @Size(max = 60) String fabric,
        @Size(max = 40) String color,
        @Size(max = 60) String brand,
        @Size(max = 1000) String description,
        @Positive(message = "Enter a valid retail price") long price,
        @PositiveOrZero(message = "Cost price cannot be negative") long costPrice,
        @PositiveOrZero(message = "Stock cannot be negative") int stock,
        boolean stitchable,
        @PositiveOrZero(message = "Stitching charge cannot be negative") long stitchingCharge,
        @PositiveOrZero(message = "Stitching cost cannot be negative") long stitchingCost,
        @Size(max = 40) String tag,
        boolean active) {
}
