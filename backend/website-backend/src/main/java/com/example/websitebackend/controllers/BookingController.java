package com.example.websitebackend.controllers;

import com.example.websitebackend.models.Booking;
import com.example.websitebackend.services.BookingService;
import com.example.websitebackend.services.EmailService;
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
    private final EmailService emailService;

    public BookingController(
            BookingService bookingService,
            EmailService emailService
    ) {
        this.bookingService = bookingService;
        this.emailService = emailService;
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

        // Retrieves the logged-in user's session information.
        String user_id = (String) session.getAttribute("userId");
        String email = (String) session.getAttribute("email");

        if (user_id == null || email == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in before booking."
            );
        }

        if (booking.getService() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a service."
            );
        }

        // Uses the authenticated user's email address.
        booking.setEmail(email);

        // Saves the booking to MongoDB.
        Booking savedBooking =
                bookingService.addBooking(booking, user_id);

        // Sends the confirmation after the booking is saved.
        try {

            String emailResult =
                    emailService.sendBookingConfirmation(
                            savedBooking,
                            email
                    );

            System.out.println(emailResult);

        } catch (Exception e) {

            System.err.println(
                    "Unable to send booking confirmation: " +
                            e.getMessage()
            );
        }

        return savedBooking;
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