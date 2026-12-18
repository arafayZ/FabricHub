package com.fabrichub.order;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, String> {
    List<CustomerOrder> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<CustomerOrder> findAllByOrderByCreatedAtDesc();

    List<CustomerOrder> findByCreatedAtAfterOrderByCreatedAtAsc(Instant from);

    @Query("select coalesce(sum(o.total), 0L) from CustomerOrder o")
    long totalVolume();
}
