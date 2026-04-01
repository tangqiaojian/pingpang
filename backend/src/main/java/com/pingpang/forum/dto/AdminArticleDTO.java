package com.pingpang.forum.dto;

import lombok.Data;

import java.time.OffsetDateTime;
import java.util.List;

@Data
public class AdminArticleDTO {

    private Long id;
    private String title;
    private String excerpt;
    private String content;
    private String coverImage;
    private String category;
    private Integer categoryId;
    private Long authorId;
    private String authorName;
    private String sourceType;
    private String sourceUrl;
    private String status;
    private Boolean isTop;
    private Integer viewCount;
    private Integer likeCount;
    private Integer commentCount;
    private Integer favoriteCount;
    private OffsetDateTime publishedAt;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
    private List<String> tags;
}
