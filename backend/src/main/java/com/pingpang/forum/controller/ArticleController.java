package com.pingpang.forum.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.pingpang.common.result.PageResult;
import com.pingpang.common.result.R;
import com.pingpang.forum.dto.ArticleDTO;
import com.pingpang.forum.service.ArticleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@Tag(name = "文章管理", description = "论坛文章相关接口")
@RestController
@RequestMapping("/api/v1/articles")
@RequiredArgsConstructor
public class ArticleController {

    private final ArticleService articleService;

    @Operation(
            summary = "获取文章列表",
            description = "分页获取文章列表，支持按分类和关键词筛选"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "成功获取文章列表",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = R.class)
                    )
            )
    })
    @GetMapping
    public R<PageResult<ArticleDTO>> listArticles(
            @Parameter(description = "页码，默认1") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页数量，默认20，最大50") @RequestParam(defaultValue = "20") int pageSize,
            @Parameter(description = "分类标识") @RequestParam(required = false) String category,
            @Parameter(description = "搜索关键词") @RequestParam(required = false) String keyword) {

        if (pageSize > 50) pageSize = 50;

        Page<ArticleDTO> result = articleService.listArticles(page, pageSize, category, keyword);
        PageResult<ArticleDTO> pageResult = new PageResult<>(
                result.getRecords(), result.getTotal(), (int) result.getCurrent(), (int) result.getSize());
        return R.ok(pageResult);
    }

    @Operation(
            summary = "获取文章详情",
            description = "根据文章ID获取详细信息"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "成功获取文章详情",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = R.class)
                    )
            ),
            @ApiResponse(responseCode = "404", description = "文章不存在")
    })
    @GetMapping("/{id}")
    public R<ArticleDTO> getArticle(
            @Parameter(description = "文章ID", required = true) @PathVariable Long id) {
        return R.ok(articleService.getArticleById(id));
    }
}
