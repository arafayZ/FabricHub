package com.fabrichub.order;

import com.fabrichub.common.ApiException;
import com.fabrichub.security.CurrentUser;
import com.fabrichub.security.Role;
import com.fabrichub.security.Roles;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    public record TrackDto(String id, int status, boolean hasStitching) {
    }

    private final OrderService service;
    private final CustomerOrderRepository orders;

    public OrderController(OrderService service, CustomerOrderRepository orders) {
        this.service = service;
        this.orders = orders;
    }

    /** Checkout: order place karo (sirf customer). */
    @PostMapping
    @Roles(Role.CUSTOMER)
    public OrderDto create(@Valid @RequestBody CreateOrderRequest req, HttpServletRequest http) {
        return service.create(CurrentUser.get(http), req);
    }

    /** Customer ke apne orders (naye pehle). */
    @GetMapping("/mine")
    @Roles(Role.CUSTOMER)
    public List<OrderDto> mine(HttpServletRequest http) {
        return orders.findByUserIdOrderByCreatedAtDesc(CurrentUser.get(http).id()).stream().map(OrderDto::from).toList();
    }

    /** Public tracking: sirf order number aur status (koi personal info nahi). */
    @GetMapping("/track/{id}")
    public TrackDto track(@PathVariable String id) {
        CustomerOrder o = orders.findById(id.trim().toUpperCase(Locale.ROOT))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No order found with that number."));
        return new TrackDto(o.getId(), o.getStatus(), o.isHasStitching());
    }
}
