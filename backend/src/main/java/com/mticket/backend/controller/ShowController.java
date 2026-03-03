package com.mticket.backend.controller;

import com.mticket.backend.model.Show;
import com.mticket.backend.repository.ShowRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/shows")
@CrossOrigin(origins = "http://localhost:5173")
public class ShowController {

    @Autowired
    private ShowRepository showRepository;

    @GetMapping("/movie/{movieId}")
    public List<Show> getShowsByMovie(@PathVariable Long movieId, @RequestParam(required = false) String location) {
        if (location != null && !location.isEmpty() && !location.equals("Select Location")) {
            return showRepository.findByMovieIdAndTheaterLocation(movieId, location);
        }
        return showRepository.findByMovieId(movieId);
    }

    @PostMapping
    public Show createShow(@RequestBody Show show) {
        return showRepository.save(show);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Show> updateShow(@PathVariable Long id, @RequestBody Show showDetails) {
        return showRepository.findById(id)
                .map(show -> {
                    show.setTime(showDetails.getTime());
                    show.setTicketPrices(showDetails.getTicketPrices());
                    show.setSubtitles(showDetails.isSubtitles());
                    show.setTheater(showDetails.getTheater());
                    show.setMovie(showDetails.getMovie());
                    return ResponseEntity.ok(showRepository.save(show));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @Autowired
    private com.mticket.backend.repository.BookingRepository bookingRepository;

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteShow(@PathVariable Long id) {
        return showRepository.findById(id)
                .map(show -> {
                    // Delete all bookings associated with this show first
                    List<com.mticket.backend.model.Booking> bookings = bookingRepository.findByShowId(id);
                    bookingRepository.deleteAll(bookings);

                    showRepository.delete(show);
                    return ResponseEntity.ok().build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/bulk")
    public ResponseEntity<?> createShowsBulk(@RequestBody com.mticket.backend.dto.BulkShowRequest request) {
        if (request.getFromDate() == null || request.getToDate() == null) {
            return ResponseEntity.badRequest().body("From and To dates are required");
        }

        List<Long> theaterIds = request.getTheaterIds();
        if (theaterIds == null || theaterIds.isEmpty()) {
            if (request.getTheaterId() != null) {
                theaterIds = java.util.Collections.singletonList(request.getTheaterId());
            } else {
                return ResponseEntity.badRequest().body("Theater ID(s) required");
            }
        }

        java.util.Calendar calendar = java.util.Calendar.getInstance();
        calendar.setTime(request.getFromDate());

        List<Show> showsToSave = new java.util.ArrayList<>();

        // Create shows for each day in the range
        while (!calendar.getTime().after(request.getToDate())) {
            java.util.Date currentDate = calendar.getTime();

            for (Long theaterId : theaterIds) {
                for (String time : request.getTimes()) {
                    // Check if show already exists
                    if (showRepository.existsByTheaterIdAndDateAndTime(theaterId, currentDate, time)) {
                        return ResponseEntity.badRequest().body("Show already exists for Theater ID " + theaterId
                                + " on " + currentDate + " at " + time);
                    }

                    Show show = new Show();
                    show.setDate(currentDate); // Using the loop date
                    show.setTime(time);
                    show.setTicketPrices(request.getTicketPrices());
                    show.setSubtitles(request.isSubtitles());

                    com.mticket.backend.model.Movie movie = new com.mticket.backend.model.Movie();
                    movie.setId(request.getMovieId());
                    show.setMovie(movie);

                    com.mticket.backend.model.Theater theater = new com.mticket.backend.model.Theater();
                    theater.setId(theaterId);
                    show.setTheater(theater);

                    showsToSave.add(show);
                }
            }
            calendar.add(java.util.Calendar.DATE, 1);
        }

        List<Show> savedShows = showRepository.saveAll(showsToSave);
        return ResponseEntity.ok(savedShows);
    }
}
