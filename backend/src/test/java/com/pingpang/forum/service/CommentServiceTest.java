package com.pingpang.forum.service;

import com.pingpang.common.config.UserPrincipal;
import com.pingpang.forum.dto.CommentDTO;
import com.pingpang.forum.dto.CommentRequest;
import com.pingpang.forum.entity.Comment;
import com.pingpang.forum.mapper.CommentMapper;
import com.pingpang.user.mapper.UserMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class CommentServiceTest {

    @Mock
    private CommentMapper commentMapper;

    @Mock
    private UserMapper userMapper;

    @InjectMocks
    private CommentService commentService;

    @Test
    void createCommentEscapesHtmlBeforeInsertAndResponse() {
        ArgumentCaptor<Comment> commentCaptor = ArgumentCaptor.forClass(Comment.class);
        doNothing().when(commentMapper).incrementArticleCommentCount(anyLong());

        UserPrincipal principal = new UserPrincipal(7L, "codex", "secret", "codex@example.com", "Codex", "", "user");
        CommentRequest request = new CommentRequest(1L, "<img src=x onerror=alert(1)>", null, null);

        CommentDTO dto = commentService.createComment(request, principal);

        verify(commentMapper).insert(commentCaptor.capture());
        assertEquals("&lt;img src=x onerror=alert(1)&gt;", commentCaptor.getValue().getContent());
        assertEquals("&lt;img src=x onerror=alert(1)&gt;", dto.getContent());
    }
}
