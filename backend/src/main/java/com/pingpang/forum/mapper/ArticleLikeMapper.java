package com.pingpang.forum.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.pingpang.forum.entity.ArticleLike;
import java.util.List;
import java.util.Map;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface ArticleLikeMapper extends BaseMapper<ArticleLike> {

    @Update("UPDATE pp_article SET like_count = like_count + 1 WHERE id = #{articleId}")
    void incrementArticleLikeCount(Long articleId);

    @Update("UPDATE pp_article SET like_count = GREATEST(like_count - 1, 0) WHERE id = #{articleId}")
    void decrementArticleLikeCount(Long articleId);

    @Select("SELECT COUNT(*) FROM pp_article_like WHERE article_id = #{articleId}")
    int countByArticleId(Long articleId);

    @Select("""
            <script>
            SELECT article_id AS articleId, COUNT(*) AS total
            FROM pp_article_like
            WHERE article_id IN
            <foreach collection='articleIds' item='articleId' open='(' separator=',' close=')'>
                #{articleId}
            </foreach>
            GROUP BY article_id
            </script>
            """)
    List<ArticleCountRow> countByArticleIds(@Param("articleIds") List<Long> articleIds);

    // 使用具体类而不是Map接口
    static class ArticleCountRow {
        private Long articleId;
        private Integer total;
        
        public Long getArticleId() {
            return articleId;
        }
        
        public void setArticleId(Long articleId) {
            this.articleId = articleId;
        }
        
        public Integer getTotal() {
            return total;
        }
        
        public void setTotal(Integer total) {
            this.total = total;
        }
    }
}
