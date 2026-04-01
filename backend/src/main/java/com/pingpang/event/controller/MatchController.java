package com.pingpang.event.controller;

import com.pingpang.common.result.R;
import com.pingpang.event.dto.MatchDTO;
import com.pingpang.event.service.MatchService;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "比赛管理", description = "赛事比分相关接口")
@RestController
@RequestMapping("/api/v1/matches")
@RequiredArgsConstructor
public class MatchController {

    private final MatchService matchService;

    @Operation(
            summary = "获取比赛列表",
            description = "获取比赛列表，可按状态筛选"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "成功获取比赛列表",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = R.class)
                    )
            )
    })
    @GetMapping
    public R<List<MatchDTO>> listMatches(
            @Parameter(description = "比赛状态：upcoming-即将开始，ongoing-进行中，finished-已结束") 
            @RequestParam(required = false) String status) {
        return R.ok(matchService.listMatches(status));
    }

    @Operation(
            summary = "获取直播比赛",
            description = "获取当前正在直播的比赛列表"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "成功获取直播比赛列表",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = R.class)
                    )
            )
    })
    @GetMapping("/live")
    public R<List<MatchDTO>> listLiveMatches() {
        return R.ok(matchService.listLiveMatches());
    }
}
