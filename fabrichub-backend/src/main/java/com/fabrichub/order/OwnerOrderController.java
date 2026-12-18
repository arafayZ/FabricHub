package com.fabrichub.order;

import com.fabrichub.common.ApiException;
import com.fabrichub.security.Role;
import com.fabrichub.security.Roles;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Owner: saare orders dekhna aur status update karna. */
@RestController
@RequestMapping("/api/owner/orders")
@Roles(Role.SELLER)
public class OwnerOrderController {

    private static final int DISPATCHED = 2;
    private static final int DELIVERED = 3;

    private final CustomerOrderRepository orders;

    public OwnerOrderController(CustomerOrderRepository orders) {
        this.orders = orders;
    }

    @GetMapping
    public List<OrderDto> all() {
        return orders.findAllByOrderByCreatedAtDesc().stream().map(OrderDto::from).toList();
    }

    /** Status aage: Confirmed > Stitching (sirf stitched orders) > Dispatched > Delivered. */
    @PatchMapping("/{id}/advance")
    @Transactional
    public OrderDto advance(@PathVariable String id) {
        CustomerOrder o = orders.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
        if (o.getStatus() < DELIVERED) {
            int next = o.getStatus() + 1;
            if (o.getStatus() == 0 && !o.isHasStitching()) next = DISPATCHED; // stitching step skip
            o.setStatus(next);
        }
        return OrderDto.from(orders.save(o));
    }
}
