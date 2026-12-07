package com.example.websitebackend.models.enums;

import lombok.Getter;

@Getter
public enum Services {

    RECOVERY_BOOKING("Recovery Booking", 50.00),
    RECOVERY_FOUND("Recovery Found", 100.00),
    DRONE_LEARNING("Drone Learning", 50.00),
    REAL_ESTATE_PHOTOGRAPHY("Real Estate Photography", 150.00),
    WEBSITE_BUILDING("Website Building", 200.00);

    private final String serviceName;
    private final double price;

    Services(String serviceName, double price) {
        this.serviceName = serviceName;
        this.price = price;
    }

}