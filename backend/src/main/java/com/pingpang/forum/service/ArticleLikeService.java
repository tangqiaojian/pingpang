package com.pingpang.forum.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.pingpang.common.exception.BizException;
import com.pingpang.forum.entity.Article;
import com.pingpang.forum.entity.ArticleLike;
import com.pingpang.forum.mapper.ArticleLikeMapper;
import com.pingpang.forum.mapper.ArticleMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class ArticleLikeService {

    private final ArticleLikeMapper articleLikeMapper;
    private final ArticleMapper articleMapper;

    public boolean isLiked(Long articleId, Long userId) {
        LambdaQueryWrapper<ArticleLike> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ArticleLike::getArticleId, articleId)
                .eq(ArticleLike::getUserId, userId);
        return articleLikeMapper.selectCount(wrapper) > 0;
    }

    @Transactional
    public LikeResult like(Long articleId, Long userId) {
        lockArticle(articleId);
        LambdaQueryWrapper<ArticleLike> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ArticleLike::getArticleId, articleId)
                .eq(ArticleLike::getUserId, userId);

        long count = articleLikeMapper.selectCount(wrapper);

        if (count == 0) {
            ArticleLike articleLike = new ArticleLike();
            articleLike.setArticleId(articleId);
            articleLike.setUserId(userId);
            try {
                articleLikeMapper.insert(articleLike);
                articleLikeMapper.incrementArticleLikeCount(articleId);
                log.info("User {} liked article {}", userId, articleId);
            } catch (DuplicateKeyException e) {
                log.info("User {} duplicate-like raced on article {}", userId, articleId);
            }
        } else {
            log.info("User {} already liked article {}", userId, articleId);
        }

        return new LikeResult(true, articleLikeMapper.countByArticleId(articleId));
    }

    @Transactional
    public LikeResult unlike(Long articleId, Long userId) {
        lockArticle(articleId);
        LambdaQueryWrapper<ArticleLike> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ArticleLike::getArticleId, articleId)
                .eq(ArticleLike::getUserId, userId);

        int deleted = articleLikeMapper.delete(wrapper);
        if (deleted > 0) {
            articleLikeMapper.decrementArticleLikeCount(articleId);
            log.info("User {} unliked article {}", userId, articleId);
        }

        return new LikeResult(false, articleLikeMapper.countByArticleId(articleId));
    }

    public record LikeResult(boolean liked, int likeCount) {}

    private void lockArticle(Long articleId) {
        Article article = articleMapper.selectByIdForUpdate(articleId);
        if (article == null) {
            throw new BizException(404, "Article not found");
        }
    }
}
