package com.fabrichub.product;

import com.fabrichub.common.ApiException;
import com.fabrichub.wishlist.WishlistRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
public class ProductService {

    private final ProductRepository products;
    private final WishlistRepository wishlist;

    public ProductService(ProductRepository products, WishlistRepository wishlist) {
        this.products = products;
        this.wishlist = wishlist;
    }

    /** Customers ko sirf active products dikhte hain. */
    public List<Product> publicList() {
        return products.findByActiveTrueOrderById();
    }

    public List<Product> all() {
        return products.findAllByOrderById();
    }

    public Optional<Product> find(int id) {
        return products.findById(id);
    }

    public boolean exists(int id) {
        return products.existsById(id);
    }

    public Product get(int id) {
        return products.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
    }

    @Transactional
    public Product create(ProductRequest r) {
        Product p = new Product();
        p.setId(products.findTopByOrderByIdDesc().map(x -> x.getId() + 1).orElse(1));
        apply(p, r);
        return products.save(p);
    }

    @Transactional
    public Product update(int id, ProductRequest r) {
        Product p = get(id);
        apply(p, r);
        return products.save(p);
    }

    @Transactional
    public Product setStock(int id, int stock) {
        Product p = get(id);
        p.setStock(stock);
        return products.save(p);
    }

    @Transactional
    public void delete(int id) {
        Product p = get(id);
        wishlist.deleteByProductId(id);
        products.delete(p);
    }

    @Transactional
    public Product setImage(int id, String image) {
        Product p = get(id);
        p.setImage(image);
        return products.save(p);
    }

    private void apply(Product p, ProductRequest r) {
        p.setName(r.name().trim());
        p.setGender("men".equals(r.gender().trim().toLowerCase(Locale.ROOT)) ? "men" : "women");
        p.setFabric(r.fabric().trim());
        p.setColor(r.color() == null ? "" : r.color().trim());
        p.setBrand(r.brand() == null ? "" : r.brand().trim());
        p.setDescription(r.description() == null ? "" : r.description().trim());
        p.setPrice(r.price());
        p.setCostPrice(r.costPrice());
        p.setStock(r.stock());
        p.setStitchable(r.stitchable());
        p.setStitchingCharge(r.stitchable() ? r.stitchingCharge() : 0);
        p.setStitchingCost(r.stitchable() ? r.stitchingCost() : 0);
        p.setTag(r.tag() == null || r.tag().isBlank() ? "New arrival" : r.tag().trim());
        p.setActive(r.active());
    }
}
