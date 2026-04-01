package com.pingpang.forum.dto;

import lombok.Data;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
public class CommentDTO {

    private Long id;
    private Long articleId;
    private Long userId;
    private String username;
    private String nickname;
    private String avatar;
    private String content;
    private Integer likeCount;
    private Long parentId;
    private String replyToUsername;
    private OffsetDateTime createdAt;
    private List<CommentDTO> replies = new ArrayList<>();
}
