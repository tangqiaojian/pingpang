package com.pingpang.forum.mapper;

/**
 * 文章计数结果类
 * 用于文章点赞数和评论数查询的结果映射
 * 
 * @author PingPang Team
 * @since 1.0
 */
public class ArticleCountRow {
    private Long articleId;
    private Integer total;
    
    public ArticleCountRow() {}
    
    public ArticleCountRow(Long articleId, Integer total) {
        this.articleId = articleId;
        this.total = total;
    }
    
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