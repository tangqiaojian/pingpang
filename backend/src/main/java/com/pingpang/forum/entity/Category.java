package com.pingpang.forum.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("pp_category")
public class Category {

    @TableId(type = IdType.AUTO)
    private Integer id;

    private String name;
    private String icon;
    private Integer sortOrder;
    private Integer status;
}
