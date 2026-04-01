package com.pingpang.forum.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.pingpang.forum.entity.Comment;
import java.util.List;
import java.util.Map;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface CommentMapper extends BaseMapper<Comment> {

    @Update("UPDATE pp_article SET comment_count = comment_count + 1 WHERE id = #{articleId}")
    void incrementArticleCommentCount(Long articleId);

    @Select("""
            <script>
            SELECT article_id AS articleId, COUNT(*) AS total
            FROM pp_comment
            WHERE status = 1
              AND article_id IN
            <foreach collection='articleIds' item='articleId' open='(' separator=',' close=')'>
                #{articleId}
            </foreach>
            GROUP BY article_id
            </script>
            """)
    List<ArticleCountRow> countByArticleIds(@Param("articleIds") List<Long> articleIds);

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
