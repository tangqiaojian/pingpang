package com.pingpang.forum.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.OffsetDateTime;

@Data
@TableName("pp_article")
public class Article {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String title;
    private String excerpt;
    private String content;
    private String coverImage;
    private Integer categoryId;
    private Long authorId;
    private String sourceType;
    private String sourceUrl;
    private String status;
    private Boolean isTop;
    private Integer viewCount;
    private Integer likeCount;
    private Integer commentCount;
    private Integer favoriteCount;
    private OffsetDateTime publishedAt;

    @TableField(fill = FieldFill.INSERT)
    private OffsetDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private OffsetDateTime updatedAt;
}
