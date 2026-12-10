package com.example.websitebackend.services;

import com.example.websitebackend.iServices.IEmailServices;
import com.example.websitebackend.models.Booking;
import com.example.websitebackend.models.EmailDetails;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
public class EmailService implements IEmailServices {

    private final JavaMailSender javaMailSender;

    @Value("${spring.mail.username}")
    private String sender;

    public EmailService(JavaMailSender javaMailSender) {
        this.javaMailSender = javaMailSender;
    }

    @Override
    public String sendSimpleMail(EmailDetails details) {

        try {

            SimpleMailMessage mailMessage =
                    new SimpleMailMessage();

            mailMessage.setFrom(sender);

            mailMessage.setTo(
                    details.getRecipient()
            );

            mailMessage.setText(
                    details.getMsgBody()
            );

            mailMessage.setSubject(
                    details.getSubject()
            );

            javaMailSender.send(mailMessage);

            return "Mail Sent Successfully";

        } catch (Exception e) {

            return "Error while sending mail";
        }
    }


    // Sends a booking confirmation to the logged-in user.
    public String sendBookingConfirmation(
            Booking booking,
            String email
    ) {

        EmailDetails details = new EmailDetails();

        String serviceName = booking.getService().getServiceName();

        String servicePrice = String.format(
                Locale.US,
                "$%.2f",
                booking.getService().getPrice()
        );

        // Uses the authenticated user's email address.
        details.setRecipient(email);

        // Uses the name of the booked service as the subject.
        details.setSubject(serviceName);

        // Creates the booking confirmation message.
        details.setMsgBody(
                "Hello " + booking.getName() + ",\n\n" +

                        "Thank you for booking a service with me!\n\n" +

                        "DETAILS\n" +
                        "------------------------------\n" +

                        "Service: " + serviceName + "\n" +

                        "Date: " + booking.getDate() + "\n" +

                        "Time: " + booking.getTime() + "\n" +

                        "Email: " + email + "\n" +

                        "Phone: " + booking.getPhone() + "\n" +

                        "Additional Information: " +
                        (booking.getAdditionalinfo() == null ||
                                booking.getAdditionalinfo().isBlank()
                                ? "None"
                                : booking.getAdditionalinfo()) + "\n\n" +

                        "Service Price: " + servicePrice + "\n\n" +

                        "----------------------------------------\n\n" +

                        "Thank you for choosing my services. " +
                        "I look forward to working with you!\n\n" +

                        "Cannon Rivera\n" +
                        "Software Developer & Drone Pilot\n" +
                        "cannonrivera45@gmail.com"
        );

        return sendSimpleMail(details);
    }
}