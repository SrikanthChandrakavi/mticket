package com.mticket.backend.repository;

import com.mticket.backend.model.Movie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Date;

public interface MovieRepository extends JpaRepository<Movie, Long> {
    @Query("SELECT DISTINCT m FROM Movie m LEFT JOIN Show s ON s.movie = m LEFT JOIN Theater t ON s.theater = t WHERE (LOWER(t.location) = LOWER(:location)) OR (s.id IS NULL)")
    List<Movie> findMoviesByLocation(@Param("location") String location);

    List<Movie> findByTitleContainingIgnoreCase(String title);

    List<Movie> findByTitleContainingIgnoreCaseAndReleaseDateLessThanEqual(String title, Date maxDate);
}
