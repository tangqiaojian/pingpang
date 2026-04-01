package com.pingpang.forum.controller;

import com.pingpang.common.config.UserPrincipal;
import com.pingpang.common.exception.BizException;
import com.pingpang.common.result.R;
import com.pingpang.forum.service.ArticleLikeService;
import com.pingpang.forum.service.ArticleLikeService.LikeResult;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/likes")
@RequiredArgsConstructor
public class ArticleLikeController {

    private final ArticleLikeService articleLikeService;

    @PostMapping("/article/{articleId}")
    public R<LikeResult> likeArticle(
            @PathVariable Long articleId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        if (!(userDetails instanceof UserPrincipal userPrincipal)) {
            throw new BizException(401, "Authentication required");
        }
        return R.success(articleLikeService.like(articleId, userPrincipal.getId()));
    }

    @DeleteMapping("/article/{articleId}")
    public R<LikeResult> unlikeArticle(
            @PathVariable Long articleId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        if (!(userDetails instanceof UserPrincipal userPrincipal)) {
            throw new BizException(401, "Authentication required");
        }
        return R.success(articleLikeService.unlike(articleId, userPrincipal.getId()));
    }

    @GetMapping("/article/{articleId}")
    public R<Boolean> checkArticleLike(
            @PathVariable Long articleId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        if (!(userDetails instanceof UserPrincipal userPrincipal)) {
            throw new BizException(401, "Authentication required");
        }
        return R.success(articleLikeService.isLiked(articleId, userPrincipal.getId()));
    }
}
