package com.pingpang.event.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDate;
import java.time.OffsetDateTime;

@Data
@TableName("pp_tournament")
public class Tournament {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String name;
    private String type;
    private String season;
    private LocalDate startDate;
    private LocalDate endDate;
    private String venue;
    private String city;
    private String country;
    private String logo;
    private String status;
    private String description;

    @TableField(fill = FieldFill.INSERT)
    private OffsetDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private OffsetDateTime updatedAt;
}
