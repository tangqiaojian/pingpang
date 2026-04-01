package com.pingpang.forum.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.pingpang.common.exception.BizException;
import com.pingpang.forum.dto.ArticleDTO;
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
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class ArticleServiceImpl implements ArticleService {

    private final ArticleMapper articleMapper;
    private final CategoryMapper categoryMapper;
    private final TagMapper tagMapper;
    private final UserMapper userMapper;
    private final ArticleLikeMapper articleLikeMapper;
    private final CommentMapper commentMapper;

    @Override
    public Page<ArticleDTO> listArticles(int page, int pageSize, String category, String keyword) {
        LambdaQueryWrapper<Article> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Article::getStatus, "published");

        if (StringUtils.hasText(category)) {
            Category cat = categoryMapper.selectOne(
                    new LambdaQueryWrapper<Category>().eq(Category::getName, category));
            if (cat != null) {
                wrapper.eq(Article::getCategoryId, cat.getId());
            }
        }

        if (StringUtils.hasText(keyword)) {
            wrapper.and(w -> w.like(Article::getTitle, keyword)
                    .or().like(Article::getExcerpt, keyword));
        }

        wrapper.orderByDesc(Article::getIsTop).orderByDesc(Article::getPublishedAt);

        Page<Article> articlePage = articleMapper.selectPage(new Page<>(page, pageSize), wrapper);
        List<Article> articles = articlePage.getRecords();

        if (articles.isEmpty()) {
            Page<ArticleDTO> empty = new Page<>(page, pageSize, 0);
            empty.setRecords(List.of());
            return empty;
        }

        ArticleDataCache cache = batchLoadRelatedData(articles);

        List<ArticleDTO> dtoList = articles.stream()
                .map(article -> toDTO(article, cache))
                .collect(Collectors.toList());

        Page<ArticleDTO> dtoPage = new Page<>(articlePage.getCurrent(), articlePage.getSize(), articlePage.getTotal());
        dtoPage.setRecords(dtoList);
        return dtoPage;
    }

    @Override
    public ArticleDTO getArticleById(Long id) {
        Article article = articleMapper.selectById(id);
        if (article == null || !"published".equals(article.getStatus())) {
            throw new BizException(40401, "Article not found");
        }
        ArticleDataCache cache = batchLoadRelatedData(List.of(article));
        return toDTO(article, cache);
    }

    private ArticleDTO toDTO(Article article, ArticleDataCache cache) {
        ArticleDTO dto = new ArticleDTO();
        dto.setId(article.getId());
        dto.setTitle(article.getTitle());
        dto.setExcerpt(article.getExcerpt());
        dto.setContent(article.getContent());
        dto.setCoverImage(article.getCoverImage());
        dto.setViewCount(article.getViewCount());
        dto.setLikeCount(cache.likeCountMap.getOrDefault(article.getId(), 0));
        dto.setCommentCount(cache.commentCountMap.getOrDefault(article.getId(), 0));
        dto.setPublishedAt(article.getPublishedAt());

        if (article.getCategoryId() != null) {
            Category cat = cache.categoryMap.get(article.getCategoryId());
            if (cat != null) {
                dto.setCategory(cat.getName());
            }
        }

        if (article.getAuthorId() != null) {
            User author = cache.userMap.get(article.getAuthorId());
            if (author != null) {
                ArticleDTO.AuthorDTO authorDTO = new ArticleDTO.AuthorDTO();
                authorDTO.setId(author.getId());
                authorDTO.setName(author.getNickname());
                authorDTO.setAvatar(author.getAvatar());
                dto.setAuthor(authorDTO);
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
