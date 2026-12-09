package com.example.websitebackend.controllers;

import com.example.websitebackend.models.Booking;
import com.example.websitebackend.services.BookingService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/personalwebsite/bookings")
@CrossOrigin(
        origins = "http://localhost:5173",
        allowCredentials = "true"
)
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping("/mybookings")
    public List<Booking> getMyBookings(HttpSession session) {

        String user_id = (String) session.getAttribute("userId");

        if (user_id == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in to view your bookings."
            );
        }

        return bookingService.findByUserid(user_id);
    }

    @PostMapping("/add")
    public Booking addBooking(
            @RequestBody Booking booking,
            HttpSession session
    ) {
        System.out.println("Booking request received.");
        System.out.println("Service: " + booking.getService());
        System.out.println("Date: " + booking.getDate());
        System.out.println("Time: " + booking.getTime());

        String user_id = (String) session.getAttribute("userId");

        System.out.println("User session exists: " + (user_id != null));

        if (user_id == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in before booking."
            );
        }

        return bookingService.addBooking(booking, user_id);
    }


    @PutMapping("/update/{id}")
    public Booking updateBooking(
            @RequestBody Booking booking,
            @PathVariable String id
    ) {
        return bookingService.updateBooking(booking, id);
    }


    @GetMapping("/{id}")
    public Booking getBookingById(@PathVariable String id) {
        return bookingService.getBookingById(id);
    }


    @GetMapping("/email/{email}")
    public List<Booking> getBookingsByEmail(
            @PathVariable String email
    ) {
        return bookingService.getBookingsByEmail(email);
    }


    @DeleteMapping("/{id}")
    public void deleteBookingById(@PathVariable String id) {
        bookingService.deleteBookingById(id);
    }
}