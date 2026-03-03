package com.mticket.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.util.List;

@Data
@Entity
@Table(name = "theaters")
public class Theater {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String location; // City
    private String state; // State (e.g., Andhra Pradesh)
    private String district;
    private String area; // Area/Locality (e.g., Vijayawada, Gachibowli)
    private String type; // MULTIPLEX or SINGLE_SCREEN
    private int capacity;

    // Relationship with movies (Many-to-Many or One-to-Many via Shows) - keeping
    // simple for now
}
