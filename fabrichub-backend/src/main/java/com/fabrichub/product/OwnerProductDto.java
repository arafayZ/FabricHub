package com.fabrichub.product;

/** Owner dashboard ke liye: cost aur active flag bhi shamil. */
public record OwnerProductDto(int id, String name, String gender, String fabric, String color, String brand,
                              String description, long price, long costPrice, int stock, boolean stitchable,
                              long stitchingCharge, long stitchingCost, String tag, String image, boolean active) {

    public static OwnerProductDto from(Product p) {
        return new OwnerProductDto(p.getId(), p.getName(), p.getGender(), p.getFabric(), nz(p.getColor()), nz(p.getBrand()),
                nz(p.getDescription()), p.getPrice(), p.getCostPrice(), p.getStock(), p.isStitchable(),
                p.getStitchingCharge(), p.getStitchingCost(), p.getTag(), p.getImage(), p.isActive());
    }

    private static String nz(String s) {
        return s == null ? "" : s;
    }
}
