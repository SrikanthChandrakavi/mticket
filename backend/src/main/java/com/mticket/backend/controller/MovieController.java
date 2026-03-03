package com.mticket.backend.controller;

import com.mticket.backend.model.Movie;
import com.mticket.backend.repository.MovieRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/movies")
@CrossOrigin(origins = "http://localhost:5173", methods = { RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT,
        RequestMethod.DELETE })
public class MovieController {

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private com.mticket.backend.repository.ShowRepository showRepository;

    @GetMapping
    public List<Movie> getAllMovies(@RequestParam(required = false) String location) {
        if (location != null && !location.isEmpty() && !location.equals("Select Location")) {
            return movieRepository.findMoviesByLocation(location);
        }
        return movieRepository.findAll();
    }

    @GetMapping("/search")
    public List<Movie> searchMovies(@RequestParam String query) {
        return movieRepository.findByTitleContainingIgnoreCase(query);
    }

    @GetMapping("/{id}")
    public Movie getMovieById(@PathVariable Long id) {
        return movieRepository.findById(id).orElse(null);
    }

    @PostMapping
    public Movie createMovie(@RequestBody Movie movie) {
        return movieRepository.save(movie);
    }

    @PutMapping("/{id}")
    public Movie updateMovie(@PathVariable Long id, @RequestBody Movie movieDetails) {
        Movie movie = movieRepository.findById(id).orElse(null);
        if (movie != null) {
            movie.setTitle(movieDetails.getTitle());
            movie.setGenre(movieDetails.getGenre());
            movie.setLanguage(movieDetails.getLanguage());
            movie.setDurationMinutes(movieDetails.getDurationMinutes());
            movie.setDescription(movieDetails.getDescription());
            movie.setImage(movieDetails.getImage());
            movie.setReleaseDate(movieDetails.getReleaseDate());
            movie.setCast(movieDetails.getCast());
            movie.setCrew(movieDetails.getCrew());
            return movieRepository.save(movie);
        }
        return null;
    }

    @DeleteMapping("/{id}")
    public void deleteMovie(@PathVariable Long id) {
        List<com.mticket.backend.model.Show> shows = showRepository.findByMovieId(id);
        showRepository.deleteAll(shows);
        movieRepository.deleteById(id);
    }
}
