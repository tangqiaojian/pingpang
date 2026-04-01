package com.pingpang.forum.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.pingpang.common.config.UserPrincipal;
import com.pingpang.forum.dto.CommentDTO;
import com.pingpang.forum.dto.CommentRequest;
import com.pingpang.forum.entity.Comment;
import com.pingpang.forum.mapper.CommentMapper;
import com.pingpang.user.entity.User;
import com.pingpang.user.mapper.UserMapper;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.HtmlUtils;

@Slf4j
@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentMapper commentMapper;
    private final UserMapper userMapper;

    public List<CommentDTO> getCommentsByArticleId(Long articleId) {
        LambdaQueryWrapper<Comment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Comment::getArticleId, articleId)
                .eq(Comment::getStatus, 1)
                .orderByAsc(Comment::getCreatedAt);

        List<Comment> comments = commentMapper.selectList(wrapper);

        List<Long> userIds = comments.stream()
                .map(Comment::getUserId)
                .distinct()
                .collect(Collectors.toList());
        List<Long> replyToUserIds = comments.stream()
                .map(Comment::getReplyToUserId)
                .filter(id -> id != null)
                .distinct()
                .collect(Collectors.toList());
        userIds.addAll(replyToUserIds);

        Map<Long, User> userMap = userIds.stream()
                .filter(id -> id != null)
                .collect(Collectors.toMap(
                        id -> id,
                        userMapper::selectById,
                        (a, b) -> a
                ));

        Map<Long, CommentDTO> dtoMap = comments.stream()
                .collect(Collectors.toMap(Comment::getId, comment -> toDTO(comment, userMap)));

        List<CommentDTO> rootComments = new ArrayList<>();
        for (Comment comment : comments) {
            CommentDTO dto = dtoMap.get(comment.getId());
            if (comment.getParentId() == null) {
                rootComments.add(dto);
            } else {
                CommentDTO parent = dtoMap.get(comment.getParentId());
                if (parent != null) {
                    parent.getReplies().add(dto);
                }
            }
        }

        return rootComments;
    }

    @Transactional
    public CommentDTO createComment(CommentRequest request, UserPrincipal principal) {
        Comment comment = new Comment();
        comment.setArticleId(request.articleId());
        comment.setUserId(principal.getId());
        comment.setParentId(request.parentId());
        comment.setReplyToUserId(request.replyToUserId());
        comment.setContent(sanitizeContent(request.content()));
        comment.setLikeCount(0);
        comment.setStatus(1);
        comment.setCreatedAt(OffsetDateTime.now());

        commentMapper.insert(comment);
        commentMapper.incrementArticleCommentCount(request.articleId());

        return toDTO(comment, principal);
    }

    private CommentDTO toDTO(Comment comment, Map<Long, User> userMap) {
        User user = userMap.get(comment.getUserId());
        User replyUser = comment.getReplyToUserId() != null ? userMap.get(comment.getReplyToUserId()) : null;

        CommentDTO dto = new CommentDTO();
        dto.setId(comment.getId());
        dto.setArticleId(comment.getArticleId());
        dto.setUserId(comment.getUserId());
        dto.setUsername(user != null ? user.getNickname() : "匿名用户");
        dto.setNickname(user != null ? user.getNickname() : "匿名用户");
        dto.setAvatar(user != null ? user.getAvatar() : "");
        dto.setContent(sanitizeForOutput(comment.getContent()));
        dto.setLikeCount(comment.getLikeCount());
        dto.setParentId(comment.getParentId());
        dto.setReplyToUsername(replyUser != null ? replyUser.getNickname() : null);
        dto.setCreatedAt(comment.getCreatedAt());
        dto.setReplies(new ArrayList<>());
        return dto;
    }

    private CommentDTO toDTO(Comment comment, UserPrincipal principal) {
        CommentDTO dto = new CommentDTO();
        dto.setId(comment.getId());
        dto.setArticleId(comment.getArticleId());
        dto.setUserId(comment.getUserId());
        dto.setUsername(principal.getNickname() != null ? principal.getNickname() : principal.getUsername());
        dto.setNickname(principal.getNickname() != null ? principal.getNickname() : principal.getUsername());
        dto.setAvatar(principal.getAvatar() != null ? principal.getAvatar() : "");
        dto.setContent(sanitizeForOutput(comment.getContent()));
        dto.setLikeCount(comment.getLikeCount());
        dto.setParentId(comment.getParentId());
        dto.setReplyToUsername(null);
        dto.setCreatedAt(comment.getCreatedAt());
        dto.setReplies(new ArrayList<>());
        return dto;
    }

    private String sanitizeContent(String content) {
        String normalized = HtmlUtils.htmlUnescape(content == null ? "" : content.trim());
        return HtmlUtils.htmlEscape(normalized);
    }

    private String sanitizeForOutput(String content) {
        return sanitizeContent(content);
    }
}
