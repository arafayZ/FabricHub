package com.fabrichub.product;

/** Customer ko jo dikhta hai (wholesale cost aur tailor cost shamil nahi). */
public record ProductDto(int id, String name, String gender, String fabric, String color, String brand,
                         String description, long price, int stock, boolean stitchable, long stitchingCharge,
                         String tag, String image) {

    public static ProductDto from(Product p) {
        return new ProductDto(p.getId(), p.getName(), p.getGender(), p.getFabric(), nz(p.getColor()), nz(p.getBrand()),
                nz(p.getDescription()), p.getPrice(), p.getStock(), p.isStitchable(), p.getStitchingCharge(),
                p.getTag(), p.getImage());
    }

    private static String nz(String s) {
        return s == null ? "" : s;
    }
}
