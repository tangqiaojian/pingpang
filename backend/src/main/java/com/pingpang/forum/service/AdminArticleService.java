package com.pingpang.forum.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.pingpang.common.exception.BizException;
import com.pingpang.forum.dto.AdminArticleDTO;
import com.pingpang.forum.dto.AdminArticleUpdateRequest;
import com.pingpang.forum.entity.Article;
import com.pingpang.forum.entity.Category;
import com.pingpang.forum.entity.Tag;
import com.pingpang.forum.mapper.ArticleLikeMapper;
import com.pingpang.forum.mapper.ArticleMapper;
import com.pingpang.forum.mapper.CategoryMapper;
import com.pingpang.forum.mapper.CommentMapper;
import com.pingpang.forum.mapper.TagMapper;
import com.pingpang.user.entity.User;
import com.pingpang.user.mapper.UserMapper;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminArticleService {

    private final ArticleMapper articleMapper;
    private final CategoryMapper categoryMapper;
    private final TagMapper tagMapper;
    private final UserMapper userMapper;
    private final ArticleLikeMapper articleLikeMapper;
    private final CommentMapper commentMapper;

    public Page<AdminArticleDTO> listArticles(int page, int pageSize, String status, String keyword) {
        LambdaQueryWrapper<Article> wrapper = new LambdaQueryWrapper<>();

        if (StringUtils.hasText(status)) {
            wrapper.eq(Article::getStatus, status);
        }

        if (StringUtils.hasText(keyword)) {
            wrapper.and(w -> w.like(Article::getTitle, keyword)
                    .or().like(Article::getExcerpt, keyword));
        }

        wrapper.orderByDesc(Article::getCreatedAt);

        Page<Article> articlePage = articleMapper.selectPage(new Page<>(page, pageSize), wrapper);
        List<Article> articles = articlePage.getRecords();

        if (articles.isEmpty()) {
            Page<AdminArticleDTO> empty = new Page<>(page, pageSize, 0);
            empty.setRecords(List.of());
            return empty;
        }

        ArticleDataCache cache = batchLoadRelatedData(articles);

        List<AdminArticleDTO> dtoList = articles.stream()
                .map(article -> toAdminDTO(article, cache))
                .collect(Collectors.toList());

        Page<AdminArticleDTO> dtoPage = new Page<>(articlePage.getCurrent(), articlePage.getSize(), articlePage.getTotal());
        dtoPage.setRecords(dtoList);
        return dtoPage;
    }

    public AdminArticleDTO getArticleById(Long id) {
        Article article = articleMapper.selectById(id);
        if (article == null) {
            throw new BizException(404, "文章不存在");
        }
        ArticleDataCache cache = batchLoadRelatedData(List.of(article));
        return toAdminDTO(article, cache);
    }

    @Transactional
    public AdminArticleDTO updateArticle(Long id, AdminArticleUpdateRequest request) {
        Article article = articleMapper.selectById(id);
        if (article == null) {
            throw new BizException(404, "文章不存在");
        }

        String oldStatus = article.getStatus();

        if (request.title() != null) {
            article.setTitle(request.title());
        }
        if (request.excerpt() != null) {
            article.setExcerpt(request.excerpt());
        }
        if (request.content() != null) {
            article.setContent(request.content());
        }
        if (request.coverImage() != null) {
            article.setCoverImage(request.coverImage());
        }
        if (request.categoryId() != null) {
            article.setCategoryId(request.categoryId());
        }
        if (request.isTop() != null) {
            article.setIsTop(request.isTop());
        }
        if (request.status() != null) {
            article.setStatus(request.status());
            if ("published".equals(request.status()) && !"published".equals(oldStatus)) {
                article.setPublishedAt(OffsetDateTime.now());
            }
        }

        article.setUpdatedAt(OffsetDateTime.now());
        articleMapper.updateById(article);

        log.info("Admin updated article {}: status {} -> {}", id, oldStatus, article.getStatus());

        ArticleDataCache cache = batchLoadRelatedData(List.of(article));
        return toAdminDTO(article, cache);
    }

    @Transactional
    public void deleteArticle(Long id) {
        Article article = articleMapper.selectById(id);
        if (article == null) {
            throw new BizException(404, "文章不存在");
        }
        articleMapper.deleteById(id);
        log.info("Admin deleted article {}", id);
    }

    private AdminArticleDTO toAdminDTO(Article article, ArticleDataCache cache) {
        AdminArticleDTO dto = new AdminArticleDTO();
        dto.setId(article.getId());
        dto.setTitle(article.getTitle());
        dto.setExcerpt(article.getExcerpt());
        dto.setContent(article.getContent());
        dto.setCoverImage(article.getCoverImage());
        dto.setCategoryId(article.getCategoryId());
        dto.setAuthorId(article.getAuthorId());
        dto.setSourceType(article.getSourceType());
        dto.setSourceUrl(article.getSourceUrl());
        dto.setStatus(article.getStatus());
        dto.setIsTop(article.getIsTop());
        dto.setViewCount(article.getViewCount());
        dto.setLikeCount(cache.likeCountMap.getOrDefault(article.getId(), 0));
        dto.setCommentCount(cache.commentCountMap.getOrDefault(article.getId(), 0));
        dto.setFavoriteCount(article.getFavoriteCount());
        dto.setPublishedAt(article.getPublishedAt());
        dto.setCreatedAt(article.getCreatedAt());
        dto.setUpdatedAt(article.getUpdatedAt());

        if (article.getCategoryId() != null) {
            Category cat = cache.categoryMap.get(article.getCategoryId());
            if (cat != null) {
                dto.setCategory(cat.getName());
            }
        }

        if (article.getAuthorId() != null) {
            User author = cache.userMap.get(article.getAuthorId());
            if (author != null) {
                dto.setAuthorName(author.getNickname());
            }
        }

        dto.setTags(cache.articleTagMap.getOrDefault(article.getId(), List.of()));
        return dto;
    }

    private ArticleDataCache batchLoadRelatedData(List<Article> articles) {
        Set<Integer> categoryIds = articles.stream()
                .map(Article::getCategoryId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        Set<Long> authorIds = articles.stream()
                .map(Article::getAuthorId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        List<Long> articleIds = articles.stream()
                .map(Article::getId)
                .collect(Collectors.toList());

        Map<Integer, Category> categoryMap = categoryIds.isEmpty() ? Map.of()
                : categoryMapper.selectBatchIds(categoryIds).stream()
                        .collect(Collectors.toMap(Category::getId, category -> category));

        Map<Long, User> userMap = authorIds.isEmpty() ? Map.of()
                : userMapper.selectBatchIds(authorIds).stream()
                        .collect(Collectors.toMap(User::getId, user -> user));

        return new ArticleDataCache(
                categoryMap,
                userMap,
                buildArticleTagMap(articleIds),
                buildLikeCountMap(articleIds),
                buildCommentCountMap(articleIds)
        );
    }

    private Map<Long, List<String>> buildArticleTagMap(List<Long> articleIds) {
        if (articleIds.isEmpty()) {
            return Map.of();
        }

        List<TagMapper.ArticleTagPair> pairs = tagMapper.selectArticleTagPairs(articleIds);
        if (pairs.isEmpty()) {
            return Map.of();
        }

        Set<Long> tagIds = pairs.stream()
                .map(TagMapper.ArticleTagPair::tagId)
                .collect(Collectors.toSet());

        Map<Long, String> tagNameMap = tagMapper.selectBatchIds(tagIds).stream()
                .collect(Collectors.toMap(Tag::getId, Tag::getName));

        return pairs.stream()
                .filter(pair -> tagNameMap.containsKey(pair.tagId()))
                .collect(Collectors.groupingBy(
                        TagMapper.ArticleTagPair::articleId,
                        Collectors.mapping(pair -> tagNameMap.get(pair.tagId()), Collectors.toList())
                ));
    }

    private Map<Long, Integer> buildLikeCountMap(List<Long> articleIds) {
        if (articleIds.isEmpty()) {
            return Map.of();
        }
        return articleLikeMapper.countByArticleIds(articleIds).stream()
                .collect(Collectors.toMap(
                        ArticleLikeMapper.ArticleCountRow::getArticleId,
                        row -> row.getTotal() == null ? 0 : row.getTotal()
                ));
    }

    private Map<Long, Integer> buildCommentCountMap(List<Long> articleIds) {
        if (articleIds.isEmpty()) {
            return Map.of();
        }
        return commentMapper.countByArticleIds(articleIds).stream()
                .collect(Collectors.toMap(
                        CommentMapper.ArticleCountRow::getArticleId,
                        row -> row.getTotal() == null ? 0 : row.getTotal()
                ));
    }

    private record ArticleDataCache(
            Map<Integer, Category> categoryMap,
            Map<Long, User> userMap,
            Map<Long, List<String>> articleTagMap,
            Map<Long, Integer> likeCountMap,
            Map<Long, Integer> commentCountMap
    ) {}
}
