package com.pingpang.forum.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("pp_article_tag")
public class ArticleTag {

    @TableId(value = "article_id", type = IdType.INPUT)
    private Long articleId;

    @TableField("tag_id")
    private Long tagId;
}
