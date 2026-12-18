package com.fabrichub.product;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** Ek fabric (retail product). Owner dashboard se manage hota hai. */
@Entity
@Table(name = "products")
public class Product {

    @Id
    private Integer id;

    @Column(nullable = false)
    private String name;

    /** "women" ya "men" */
    @Column(nullable = false)
    private String gender;

    @Column(nullable = false)
    private String fabric;

    private String color;

    private String brand;

    @Column(length = 1000)
    private String description;

    /** Retail price (customer ko) */
    @Column(nullable = false)
    private long price;

    /** Wholesale cost (owner ko) - customer ko kabhi nahi dikhta */
    @Column(name = "cost_price", nullable = false)
    private long costPrice;

    @Column(nullable = false)
    private int stock;

    /** Kya is fabric ki stitching available hai */
    @Column(nullable = false)
    private boolean stitchable;

    /** Stitching ka charge jo customer se liya jata hai */
    @Column(name = "stitching_charge", nullable = false)
    private long stitchingCharge;

    /** Tailor ko jo dena parta hai (profit ke hisab ke liye) */
    @Column(name = "stitching_cost", nullable = false)
    private long stitchingCost;

    @Column(nullable = false)
    private String tag = "New arrival";

    private String image;

    @Column(nullable = false)
    private boolean active = true;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public String getFabric() { return fabric; }
    public void setFabric(String fabric) { this.fabric = fabric; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public long getPrice() { return price; }
    public void setPrice(long price) { this.price = price; }
    public long getCostPrice() { return costPrice; }
    public void setCostPrice(long costPrice) { this.costPrice = costPrice; }
    public int getStock() { return stock; }
    public void setStock(int stock) { this.stock = stock; }
    public boolean isStitchable() { return stitchable; }
    public void setStitchable(boolean stitchable) { this.stitchable = stitchable; }
    public long getStitchingCharge() { return stitchingCharge; }
    public void setStitchingCharge(long stitchingCharge) { this.stitchingCharge = stitchingCharge; }
    public long getStitchingCost() { return stitchingCost; }
    public void setStitchingCost(long stitchingCost) { this.stitchingCost = stitchingCost; }
    public String getTag() { return tag; }
    public void setTag(String tag) { this.tag = tag; }
    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
