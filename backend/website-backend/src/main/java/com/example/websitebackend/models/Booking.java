package com.example.websitebackend.models;

import com.example.websitebackend.models.enums.PaymentStatus;
import com.example.websitebackend.models.enums.Services;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "bookings")
public class Booking {

    @Id
    private String id;
    private String userid;
    private Services service;
    private String name;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate date;
    private String time;
    private String email;
    private String phone;
    private String additionalinfo;
    private String squarePaymentId;
    private Long amountPaid;
    private PaymentStatus paymentStatus;
}