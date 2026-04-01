package com.pingpang.forum.dto;

import lombok.Data;

import java.time.OffsetDateTime;
import java.util.List;

@Data
public class ArticleDTO {

    private Long id;
    private String title;
    private String excerpt;
    private String content;
    private String coverImage;
    private String category;
    private AuthorDTO author;
    private List<String> tags;
    private Integer viewCount;
    private Integer likeCount;
    private Integer commentCount;
    private OffsetDateTime publishedAt;

    @Data
    public static class AuthorDTO {
        private Long id;
        private String name;
        private String avatar;
    }
}
