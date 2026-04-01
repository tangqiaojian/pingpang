package com.pingpang.forum.controller;

import com.pingpang.common.config.UserPrincipal;
import com.pingpang.common.exception.BizException;
import com.pingpang.common.result.R;
import com.pingpang.forum.dto.CommentDTO;
import com.pingpang.forum.dto.CommentRequest;
import com.pingpang.forum.service.CommentService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @GetMapping("/articles/{articleId}/comments")
    public R<List<CommentDTO>> getCommentsByArticleId(@PathVariable Long articleId) {
        return R.success(commentService.getCommentsByArticleId(articleId));
    }

    @PostMapping("/articles/{articleId}/comments")
    public R<CommentDTO> createComment(
            @PathVariable Long articleId,
            @Valid @RequestBody CommentRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        if (!(userDetails instanceof UserPrincipal userPrincipal)) {
            throw new BizException(401, "Authentication required");
        }

        CommentRequest commentRequest = new CommentRequest(
                articleId,
                request.content(),
                request.parentId(),
                request.replyToUserId()
        );
        return R.success(commentService.createComment(commentRequest, userPrincipal));
    }
}
