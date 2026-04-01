package com.pingpang.video.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.pingpang.common.result.PageResult;
import com.pingpang.common.result.R;
import com.pingpang.video.dto.VideoDTO;
import com.pingpang.video.service.VideoService;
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

@Tag(name = "视频管理", description = "视频内容相关接口")
@RestController
@RequestMapping("/api/v1/videos")
@RequiredArgsConstructor
public class VideoController {

    private final VideoService videoService;

    @Operation(
            summary = "获取视频列表",
            description = "分页获取视频列表，可按分类筛选"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "成功获取视频列表",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = R.class)
                    )
            )
    })
    @GetMapping
    public R<PageResult<VideoDTO>> listVideos(
            @Parameter(description = "页码，默认1") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页数量，默认20，最大50") @RequestParam(defaultValue = "20") int pageSize,
            @Parameter(description = "分类标识") @RequestParam(required = false) String category) {

        if (pageSize > 50) pageSize = 50;

        Page<VideoDTO> result = videoService.listVideos(page, pageSize, category);
        PageResult<VideoDTO> pageResult = new PageResult<>(
                result.getRecords(), result.getTotal(), (int) result.getCurrent(), (int) result.getSize());
        return R.ok(pageResult);
    }
}
