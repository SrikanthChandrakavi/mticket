package com.mticket.backend.config;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mticket.backend.model.Theater;
import com.mticket.backend.repository.TheaterRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.core.io.ClassPathResource;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Component
public class DataSeeder implements CommandLineRunner {
    @Autowired
    private TheaterRepository theaterRepository;

    @Autowired
    private com.mticket.backend.repository.ShowRepository showRepository;

    @Override
    public void run(String... args) throws Exception {
        // Only seed data if theaters are empty, otherwise keep existing data
        if (theaterRepository.count() == 0) {
            try {
                ObjectMapper mapper = new ObjectMapper();
                InputStream inputStream = new ClassPathResource("theaters.json").getInputStream();
                List<Map<String, Object>> statesData = mapper.readValue(inputStream,
                        new TypeReference<List<Map<String, Object>>>() {
                        });

                List<Theater> theatersToSave = new ArrayList<>();

                for (Map<String, Object> stateData : statesData) {
                    String stateName = (String) stateData.get("state");
                    List<Map<String, Object>> districtsData = (List<Map<String, Object>>) stateData.get("districts");

                    for (Map<String, Object> districtData : districtsData) {
                        String districtName = (String) districtData.get("name");
                        List<Map<String, Object>> areasData = (List<Map<String, Object>>) districtData.get("areas");

                        for (Map<String, Object> areaData : areasData) {
                            String areaName = (String) areaData.get("name");
                            List<Map<String, Object>> theatersData = (List<Map<String, Object>>) areaData
                                    .get("theaters");

                            for (Map<String, Object> theaterData : theatersData) {
                                Theater theater = new Theater();
                                theater.setName((String) theaterData.get("name"));
                                theater.setLocation((String) theaterData.get("location"));
                                theater.setCapacity((int) theaterData.get("capacity"));
                                theater.setState(stateName);
                                theater.setDistrict(districtName);
                                theater.setArea(areaName);
                                theater.setType((String) theaterData.getOrDefault("type", "MULTIPLEX"));
                                theatersToSave.add(theater);
                            }
                        }
                    }
                }

                theaterRepository.saveAll(theatersToSave);
                System.out.println("Theaters seeded successfully from JSON!");

            } catch (Exception e) {
                System.out.println("Error seeding theaters: " + e.getMessage());
                e.printStackTrace();
            }
        } else {
            System.out.println("Theaters already exist. Skipping seeding.");
        }

        // Fix missing dates for Shows (for testing purposes)
        try {
            List<com.mticket.backend.model.Show> shows = showRepository.findAll();
            if (!shows.isEmpty()) {
                java.util.Random random = new java.util.Random();
                java.util.Calendar calendar = java.util.Calendar.getInstance();

                boolean updated = false;
                for (com.mticket.backend.model.Show show : shows) {
                    if (show.getDate() == null) {
                        // Set to today + random 0-9 days
                        calendar.setTime(new java.util.Date());
                        calendar.add(java.util.Calendar.DAY_OF_YEAR, random.nextInt(10));
                        show.setDate(calendar.getTime());
                        updated = true;
                    }
                }

                if (updated) {
                    showRepository.saveAll(shows);
                    System.out.println("Updated existing shows with random future dates.");
                }
            }
        } catch (Exception e) {
            System.err.println("Error updating show dates: " + e.getMessage());
        }
    }
}
