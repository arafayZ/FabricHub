package com.fabrichub.config;

import com.fabrichub.product.ProductImportService;
import com.fabrichub.product.ProductRepository;
import com.fabrichub.security.Role;
import com.fabrichub.user.User;
import com.fabrichub.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.io.IOException;

/** Pehli baar chalne par demo accounts banata hai aur products.xlsx se products load karta hai. */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository users;
    private final ProductRepository products;
    private final ProductImportService importer;
    private final PasswordEncoder encoder;

    public DataSeeder(UserRepository users, ProductRepository products, ProductImportService importer, PasswordEncoder encoder) {
        this.users = users;
        this.products = products;
        this.importer = importer;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        seedUser("Amira Altaf", "customer@fabrichub.pk", "customer123", Role.CUSTOMER);
        seedUser("FabricHub Owner", "owner@fabrichub.pk", "owner123", Role.SELLER);

        if (products.count() == 0) {
            try {
                var result = importer.importFromExcel();
                log.info("products.xlsx se {} products load hue", result.created());
            } catch (IOException e) {
                log.warn("products.xlsx load nahi hui: {}", e.getMessage());
            }
        }
    }

    private void seedUser(String name, String email, String password, Role role) {
        if (!users.existsByEmail(email)) {
            users.save(new User(name, email, encoder.encode(password), role));
        }
    }
}
