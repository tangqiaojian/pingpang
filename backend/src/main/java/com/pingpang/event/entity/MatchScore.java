package com.pingpang.event.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.OffsetDateTime;

@Data
@TableName("pp_match_score")
public class MatchScore {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long matchId;
    private Integer setNumber;
    private Integer player1Score;
    private Integer player2Score;

    private OffsetDateTime createdAt;
}
