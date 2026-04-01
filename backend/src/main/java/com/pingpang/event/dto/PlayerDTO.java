package com.pingpang.event.dto;

import lombok.Data;

@Data
public class PlayerDTO {

    private Long id;
    private String name;
    private String nameEn;
    private String country;
    private String countryCode;
    private String avatar;
    private Integer gender;
    private Integer ranking;
}
