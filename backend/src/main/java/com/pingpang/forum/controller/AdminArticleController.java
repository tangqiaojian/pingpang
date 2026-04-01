package com.pingpang.forum.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.pingpang.common.result.PageResult;
import com.pingpang.common.result.R;
import com.pingpang.forum.dto.AdminArticleDTO;
import com.pingpang.forum.dto.AdminArticleUpdateRequest;
import com.pingpang.forum.service.AdminArticleService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/articles")
@RequiredArgsConstructor
public class AdminArticleController {

    private final AdminArticleService adminArticleService;

    @GetMapping
    public R<PageResult<AdminArticleDTO>> listArticles(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String keyword) {

        if (pageSize > 50) {
            pageSize = 50;
        }

        Page<AdminArticleDTO> result = adminArticleService.listArticles(page, pageSize, status, keyword);
        PageResult<AdminArticleDTO> pageResult = new PageResult<>(
                result.getRecords(), result.getTotal(), (int) result.getCurrent(), (int) result.getSize());
        return R.ok(pageResult);
    }

    @GetMapping("/{id}")
    public R<AdminArticleDTO> getArticle(@PathVariable Long id) {
        return R.ok(adminArticleService.getArticleById(id));
    }

    @PutMapping("/{id}")
    public R<AdminArticleDTO> updateArticle(@PathVariable Long id,
                                            @RequestBody AdminArticleUpdateRequest request) {
        return R.ok(adminArticleService.updateArticle(id, request));
    }

    @DeleteMapping("/{id}")
    public R<Void> deleteArticle(@PathVariable Long id) {
        adminArticleService.deleteArticle(id);
        return R.ok();
    }
}
