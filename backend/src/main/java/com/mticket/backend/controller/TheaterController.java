package com.mticket.backend.controller;

import com.mticket.backend.model.Theater;
import com.mticket.backend.repository.TheaterRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/theaters")
@CrossOrigin(origins = "http://localhost:5173")
public class TheaterController {

    @Autowired
    private TheaterRepository theaterRepository;

    @GetMapping
    public List<Theater> getAllTheaters() {
        return theaterRepository.findAll();
    }

    @GetMapping("/state/{state}")
    public List<Theater> getTheatersByState(@PathVariable String state) {
        return theaterRepository.findByState(state);
    }

    @GetMapping("/districts/{state}")
    public List<String> getDistrictsByState(@PathVariable String state) {
        return theaterRepository.findDistinctDistrictsByState(state);
    }

    @GetMapping("/areas/{district}")
    public List<String> getAreasByDistrict(@PathVariable String district) {
        return theaterRepository.findDistinctAreasByDistrict(district);
    }

    @GetMapping("/area/{area}")
    public List<Theater> getTheatersByArea(@PathVariable String area) {
        return theaterRepository.findByArea(area);
    }

    @PostMapping
    public Theater createTheater(@RequestBody Theater theater) {
        return theaterRepository.save(theater);
    }
}
