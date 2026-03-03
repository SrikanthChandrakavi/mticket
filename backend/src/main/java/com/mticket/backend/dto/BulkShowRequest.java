package com.mticket.backend.dto;

import lombok.Data;
import java.util.Date;
import java.util.List;
import java.util.Map;

@Data
public class BulkShowRequest {
    private Date fromDate;
    private Date toDate;
    private Long movieId;
    private Long theaterId; // Optional: for single theater
    private List<Long> theaterIds; // Optional: for multiple theaters
    private List<String> times;
    private Map<String, Double> ticketPrices;
    private boolean subtitles;
}
