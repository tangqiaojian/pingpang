package com.pingpang.video.dto;

import lombok.Data;

import java.time.OffsetDateTime;

@Data
public class VideoDTO {

    private Long id;
    private String title;
    private String description;
    private String thumbnail;
    private String category;
    private String duration;
    private String videoUrl;
    private Integer viewCount;
    private Integer likeCount;
    private OffsetDateTime publishedAt;
}
