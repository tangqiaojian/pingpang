package com.pingpang.forum.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.OffsetDateTime;

@Data
@TableName("pp_article_like")
public class ArticleLike {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long articleId;
    private Long userId;

    @TableField(fill = FieldFill.INSERT)
    private OffsetDateTime createdAt;
}