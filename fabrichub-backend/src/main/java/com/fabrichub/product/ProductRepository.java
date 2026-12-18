package com.fabrichub.product;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Integer> {
    List<Product> findByActiveTrueOrderById();

    List<Product> findAllByOrderById();

    Optional<Product> findTopByOrderByIdDesc();

    /** Order ke waqt stock lock karta hai taake do customers ek hi last piece na kharid sakein. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.id = :id")
    Optional<Product> lockById(@Param("id") int id);
}
