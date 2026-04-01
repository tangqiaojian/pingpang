package com.pingpang.event.dto;

import lombok.Data;

import java.time.LocalDate;

@Data
public class TournamentDTO {

    private Long id;
    private String name;
    private String type;
    private String season;
    private LocalDate startDate;
    private LocalDate endDate;
    private String venue;
    private String city;
    private String country;
    private String logo;
    private String status;
}
