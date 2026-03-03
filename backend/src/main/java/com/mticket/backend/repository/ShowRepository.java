package com.mticket.backend.repository;

import com.mticket.backend.model.Show;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ShowRepository extends JpaRepository<Show, Long> {
    List<Show> findByMovieId(Long movieId);

    List<Show> findByMovieIdAndTheaterLocation(Long movieId, String location);

    boolean existsByTheaterIdAndDateAndTime(Long theaterId, java.util.Date date, String time);
}
