package com.pingpang.video.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.OffsetDateTime;

@Data
@TableName("pp_video")
public class Video {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String title;
    private String description;
    private String thumbnail;
    private Integer categoryId;
    private Long authorId;
    private String status;
    private Integer duration;
    private String sourceUrl;
    @TableField("url_1080p")
    private String url1080p;
    @TableField("url_720p")
    private String url720p;
    @TableField("url_480p")
    private String url480p;
    private Long matchId;
    private Integer viewCount;
    private Integer likeCount;
    private Integer favoriteCount;
    private OffsetDateTime publishedAt;

    @TableField(fill = FieldFill.INSERT)
    private OffsetDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private OffsetDateTime updatedAt;
}
