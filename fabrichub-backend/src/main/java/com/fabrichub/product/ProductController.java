package com.fabrichub.product;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService service;

    public ProductController(ProductService service) {
        this.service = service;
    }

    /** GET /api/products : active products (public, cost price ke baghair). */
    @GetMapping
    public List<ProductDto> all() {
        return service.publicList().stream().map(ProductDto::from).toList();
    }
}
