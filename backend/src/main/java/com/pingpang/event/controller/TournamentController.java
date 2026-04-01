package com.pingpang.event.controller;

import com.pingpang.common.result.R;
import com.pingpang.event.dto.TournamentDTO;
import com.pingpang.event.service.TournamentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "赛事管理", description = "锦标赛相关接口")
@RestController
@RequestMapping("/api/v1/tournaments")
@RequiredArgsConstructor
public class TournamentController {

    private final TournamentService tournamentService;

    @Operation(
            summary = "获取赛事列表",
            description = "获取所有锦标赛列表"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "成功获取赛事列表",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = R.class)
                    )
            )
    })
    @GetMapping
    public R<List<TournamentDTO>> listTournaments() {
        return R.ok(tournamentService.listTournaments());
    }

    @Operation(
            summary = "获取赛事详情",
            description = "根据赛事ID获取详细信息"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "成功获取赛事详情",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = R.class)
                    )
            ),
            @ApiResponse(responseCode = "404", description = "赛事不存在")
    })
    @GetMapping("/{id}")
    public R<TournamentDTO> getTournament(
            @Parameter(description = "赛事ID", required = true) @PathVariable Long id) {
        return R.ok(tournamentService.getTournamentById(id));
    }
}
