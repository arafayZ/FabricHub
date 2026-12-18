package com.fabrichub.order;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

/** Order ki ek line: product, stitching choice, size / measurements, price ka snapshot. */
@Embeddable
public class OrderLine {

    @Column(name = "product_id")
    private int productId;

    @Column(name = "product_name")
    private String name;

    /** true = stitched outfit, false = unstitched fabric */
    @Column(name = "stitched")
    private boolean stitched;

    /** S, M, L, XL ya CUSTOM (unstitched ho to khali) */
    @Column(name = "size_label")
    private String size;

    /** Custom measurements ka text, e.g. "Chest 38 in; Waist 32 in" (tailor ko bheja jata hai) */
    @Column(name = "measurements", length = 600)
    private String measurements;

    /** Customer se liya gaya per piece price (fabric + stitching charge) */
    @Column(name = "unit_price")
    private long unit;

    /** Owner ki per piece cost (wholesale + tailor) - profit report ke liye */
    @Column(name = "cost_unit")
    private long costUnit;

    @Column(name = "qty")
    private int qty;

    protected OrderLine() {
    }

    public OrderLine(int productId, String name, boolean stitched, String size, String measurements,
                     long unit, long costUnit, int qty) {
        this.productId = productId;
        this.name = name;
        this.stitched = stitched;
        this.size = size;
        this.measurements = measurements;
        this.unit = unit;
        this.costUnit = costUnit;
        this.qty = qty;
    }

    public int getProductId() { return productId; }
    public String getName() { return name; }
    public boolean isStitched() { return stitched; }
    public String getSize() { return size; }
    public String getMeasurements() { return measurements; }
    public long getUnit() { return unit; }
    public long getCostUnit() { return costUnit; }
    public int getQty() { return qty; }
}
