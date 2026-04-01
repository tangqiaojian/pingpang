package com.pingpang.forum.dto;

public record AdminArticleUpdateRequest(
    String title,
    String excerpt,
    String content,
    String coverImage,
    Integer categoryId,
    String status,
    Boolean isTop
) {}
