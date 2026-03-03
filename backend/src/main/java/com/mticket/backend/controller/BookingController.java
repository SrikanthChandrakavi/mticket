package com.mticket.backend.controller;

import com.mticket.backend.model.Booking;
import com.mticket.backend.repository.BookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    @Autowired
    private BookingRepository bookingRepository; // MySQL

    @Autowired
    private com.mticket.backend.repository.BookingDynamoRepository bookingDynamoRepository; // DynamoDB

    @Autowired
    private com.mticket.backend.service.EmailService emailService;

    @Autowired
    private com.mticket.backend.repository.UserRepository userRepository;

    @Autowired
    private com.mticket.backend.repository.MovieRepository movieRepository;

    @Autowired
    private com.mticket.backend.repository.TheaterRepository theaterRepository;

    @Autowired
    private com.mticket.backend.repository.ShowRepository showRepository;

    @GetMapping
    public List<Booking> getAllBookdings() {
        return bookingRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody Booking booking) {
        try {
            booking.setBookingTime(java.time.LocalDateTime.now());
            booking.setStatus("CONFIRMED");

            // Save to MySQL (Relational Data)
            Booking savedBooking = bookingRepository.save(booking);

            // Save to DynamoDB (High Volume Data)
            try {
                com.mticket.backend.model.BookingItem dynamoBooking = new com.mticket.backend.model.BookingItem();
                dynamoBooking.setUserId(savedBooking.getUser().getId());
                dynamoBooking.setShowId(savedBooking.getShow().getId());
                dynamoBooking.setSeatNumbers(savedBooking.getSeatNumbers());
                dynamoBooking.setTotalPrice(savedBooking.getTotalPrice());
                dynamoBooking.setBookingDate(savedBooking.getBookingTime().toString());
                dynamoBooking.setId(String.valueOf(savedBooking.getId()));

                bookingDynamoRepository.save(dynamoBooking);
                System.out.println("Booking saved to DynamoDB: " + dynamoBooking.getId());
            } catch (Exception e) {
                System.err.println("Failed to save to DynamoDB: " + e.getMessage());
            }

            // Populate all transient fields needed for the email/PDF
            try {
                if (savedBooking.getMovie() != null) {
                    com.mticket.backend.model.Movie movie = movieRepository.findById(savedBooking.getMovie().getId())
                            .orElse(null);
                    if (movie != null) {
                        savedBooking.setMovie(movie);
                        savedBooking.setMovieTitle(movie.getTitle());
                    }
                }
                if (savedBooking.getTheater() != null) {
                    com.mticket.backend.model.Theater theater = theaterRepository
                            .findById(savedBooking.getTheater().getId()).orElse(null);
                    if (theater != null) {
                        savedBooking.setTheater(theater);
                        savedBooking.setTheaterName(theater.getName());
                        savedBooking.setLocation(theater.getLocation());
                    }
                }
                if (savedBooking.getShow() != null) {
                    com.mticket.backend.model.Show show = showRepository.findById(savedBooking.getShow().getId())
                            .orElse(null);
                    if (show != null) {
                        savedBooking.setShow(show);
                        savedBooking.setShowDate(show.getDate() != null ? show.getDate().toString() : "N/A");
                        savedBooking.setShowTime(show.getTime());
                    }
                }
            } catch (Exception e) {
                System.err.println("Error populating booking details for email: " + e.getMessage());
            }

            String userEmail = "bairapureddysrikanth234@gmail.com"; // Default fallback

            // Try to find actual user email
            try {
                Long userId = savedBooking.getUser().getId();
                com.mticket.backend.model.User user = userRepository.findById(userId).orElse(null);
                if (user != null && user.getEmail() != null && !user.getEmail().isEmpty()) {
                    userEmail = user.getEmail();
                }
            } catch (Exception e) {
                System.err.println("Could not lookup user email: " + e.getMessage());
            }

            // Send email directly (Synchronous)
            try {
                emailService.sendBookingConfirmation(userEmail, savedBooking);
                System.out.println("Booking confirmation email sent to: " + userEmail);
            } catch (Exception e) {
                System.err.println("Failed to send booking confirmation email directly");
                System.err.println("Error Details: " + e.getMessage());
                e.printStackTrace();
            }

            return ResponseEntity.ok(savedBooking);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error creating booking: " + e.getMessage());
        }
    }

    @GetMapping("/show/{showId}")
    public List<Booking> getBookingsByShow(@PathVariable Long showId) {
        return bookingRepository.findByShowId(showId);
    }
}
