package com.pingpang.event.controller;

import com.pingpang.common.annotation.RateLimit;
import com.pingpang.common.result.R;
import com.pingpang.event.dto.PlayerDTO;
import com.pingpang.event.service.PlayerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "球员管理", description = "球员信息相关接口")
@RestController
@RequestMapping("/api/v1/players")
@RequiredArgsConstructor
public class PlayerController {

    private final PlayerService playerService;

    @Operation(
            summary = "获取球员列表",
            description = "获取所有活跃球员的列表，按排名排序"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "成功获取球员列表",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = R.class)
                    )
            )
    })
    @RateLimit(type = RateLimit.RateLimitType.LENIENT, message = "请求过于频繁，请稍后再试")
    @GetMapping
    public R<List<PlayerDTO>> listPlayers() {
        return R.ok(playerService.listPlayers());
    }
}
