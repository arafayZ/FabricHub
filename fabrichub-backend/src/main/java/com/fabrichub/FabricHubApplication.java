package com.fabrichub;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class FabricHubApplication {
    public static void main(String[] args) {
        SpringApplication.run(FabricHubApplication.class, args);
    }
}