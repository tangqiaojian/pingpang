package com.pingpang.event.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.OffsetDateTime;

@Data
@TableName("pp_match")
public class Match {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long tournamentId;
    private String round;
    private String title;
    private String matchType;
    private Long player1Id;
    private Long player2Id;
    private String status;
    private OffsetDateTime scheduledAt;
    private String venue;

    @TableField(fill = FieldFill.INSERT)
    private OffsetDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private OffsetDateTime updatedAt;
}
