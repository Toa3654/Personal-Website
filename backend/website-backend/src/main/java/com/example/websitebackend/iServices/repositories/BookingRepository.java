package com.example.websitebackend.iServices.repositories;

import com.example.websitebackend.models.Booking;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface BookingRepository extends MongoRepository<Booking, String> {

    List<Booking> findByUserid(String userid);

    List<Booking> getBookingsByEmail(String email);

    Booking getBookingById(String id);

    void deleteBookingById(String id); 
}