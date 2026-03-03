package com.mticket.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.util.Date;

@Data
@Entity
@Table(name = "movies")
public class Movie {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String genre;
    private String language;
    private int durationMinutes;
    @Column(length = 2000)
    private String description;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String image; // URL or Base64 string for the movie poster

    @Temporal(TemporalType.DATE)
    private Date releaseDate;

    @Column(length = 1000)
    private String cast; // Comma-separated list of actors

    @Column(length = 1000)
    private String crew; // Comma-separated list of crew members
}
