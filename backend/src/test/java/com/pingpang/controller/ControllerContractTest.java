package com.pingpang.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.pingpang.common.config.UserPrincipal;
import com.pingpang.common.exception.GlobalExceptionHandler;
import com.pingpang.event.controller.TournamentController;
import com.pingpang.event.dto.TournamentDTO;
import com.pingpang.event.service.TournamentService;
import com.pingpang.forum.controller.ArticleController;
import com.pingpang.forum.controller.CommentController;
import com.pingpang.forum.dto.ArticleDTO;
import com.pingpang.forum.dto.CommentDTO;
import com.pingpang.forum.dto.CommentRequest;
import com.pingpang.forum.service.ArticleService;
import com.pingpang.forum.service.CommentService;
import com.pingpang.user.controller.UserController;
import com.pingpang.user.dto.AuthResponse;
import com.pingpang.user.dto.LoginRequest;
import com.pingpang.user.dto.UserDTO;
import com.pingpang.user.service.LoginRateLimiter;
import com.pingpang.user.service.UserService;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.security.web.method.annotation.AuthenticationPrincipalArgumentResolver;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.setup.MockMvcBuilders.standaloneSetup;

@ExtendWith(MockitoExtension.class)
class ControllerContractTest {

    @Mock
    private ArticleService articleService;

    @Mock
    private TournamentService tournamentService;

    @Mock
    private UserService userService;

    @Mock
    private LoginRateLimiter loginRateLimiter;

    @Mock
    private CommentService commentService;

    @InjectMocks
    private ArticleController articleController;

    @InjectMocks
    private TournamentController tournamentController;

    @InjectMocks
    private UserController userController;

    @InjectMocks
    private CommentController commentController;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = standaloneSetup(
                articleController,
                tournamentController,
                userController,
                commentController
        )
                .setCustomArgumentResolvers(new AuthenticationPrincipalArgumentResolver())
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void listArticlesWrapsPageResult() throws Exception {
        ArticleDTO article = new ArticleDTO();
        article.setId(1L);
        article.setTitle("WTT Finals Recap");
        article.setExcerpt("A quick look at the title match.");
        article.setPublishedAt(OffsetDateTime.parse("2026-03-31T12:00:00+08:00"));

        Page<ArticleDTO> page = new Page<>(1, 20, 1);
        page.setRecords(List.of(article));
        when(articleService.listArticles(1, 20, null, null)).thenReturn(page);

        mockMvc.perform(get("/api/v1/articles"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.items[0].title").value("WTT Finals Recap"))
                .andExpect(jsonPath("$.data.pagination.total").value(1));
    }

    @Test
    void getTournamentReturnsWrappedDetail() throws Exception {
        TournamentDTO tournament = new TournamentDTO();
        tournament.setId(1L);
        tournament.setName("WTT Champions Chongqing");
        tournament.setType("WTT Series");
        tournament.setStartDate(LocalDate.of(2026, 3, 28));
        tournament.setEndDate(LocalDate.of(2026, 3, 31));

        when(tournamentService.getTournamentById(1L)).thenReturn(tournament);

        mockMvc.perform(get("/api/v1/tournaments/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.name").value("WTT Champions Chongqing"))
                .andExpect(jsonPath("$.data.type").value("WTT Series"));
    }

    @Test
    void loginReturnsAuthPayload() throws Exception {
        UserDTO user = new UserDTO(
                7L,
                "codex_user",
                "codex@example.com",
                "Codex",
                null,
                "USER",
                LocalDateTime.of(2026, 3, 31, 16, 0)
        );
        AuthResponse response = new AuthResponse(
                "jwt-token",
                "Bearer",
                user,
                LocalDateTime.of(2026, 4, 1, 16, 0)
        );

        when(userService.login(any(LoginRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "codex_user",
                                  "password": "secret123"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.token").value("jwt-token"))
                .andExpect(jsonPath("$.data.user.username").value("codex_user"));
    }

    @Test
    void createCommentRequiresAuthentication() throws Exception {
        mockMvc.perform(post("/api/v1/articles/1/comments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "content": "Great match!"
                                }
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value(401))
                .andExpect(jsonPath("$.message").value("Authentication required"));
    }

    @Test
    void createCommentUsesAuthenticatedPrincipal() throws Exception {
        CommentDTO comment = new CommentDTO();
        comment.setId(10L);
        comment.setArticleId(1L);
        comment.setUserId(7L);
        comment.setUsername("codex_user");
        comment.setNickname("Codex");
        comment.setContent("Great match!");

        when(commentService.createComment(any(), any(UserPrincipal.class))).thenReturn(comment);

        var principal = new UserPrincipal(7L, "codex_user", "secret123", "codex@example.com", "Codex", "", "user");
        var response = commentController.createComment(
                1L,
                new CommentRequest(null, "Great match!", null, null),
                principal
        );

        assertEquals(200, response.getCode());
        assertNotNull(response.getData());
        assertEquals("Great match!", response.getData().getContent());
        assertEquals(7L, response.getData().getUserId());

        verify(commentService).createComment(any(), eq(principal));
    }
}
