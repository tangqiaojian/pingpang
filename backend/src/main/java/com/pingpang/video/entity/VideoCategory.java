package com.pingpang.video.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("pp_video_category")
public class VideoCategory {

    @TableId(type = IdType.AUTO)
    private Integer id;

    private String name;
    private String icon;
    private Integer sortOrder;
}
