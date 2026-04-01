package com.pingpang.user.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.OffsetDateTime;

@Data
@TableName("pp_user")
public class User {

    // For compatibility with Spring Security
    public String getPassword() {
        return passwordHash;
    }

    @TableId(type = IdType.AUTO)
    private Long id;

    private String username;
    private String email;
    private String passwordHash;
    private String nickname;
    private String avatar;
    private String bio;
    private Integer gender;
    private String role;
    private Integer level;
    private Integer points;
    private Integer status;
    private String wechatOpenid;
    private String weiboUid;
    private OffsetDateTime lastLoginAt;

    @TableField(fill = FieldFill.INSERT)
    private OffsetDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private OffsetDateTime updatedAt;
}
