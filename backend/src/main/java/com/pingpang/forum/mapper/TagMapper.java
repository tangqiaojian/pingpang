package com.pingpang.forum.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.pingpang.forum.entity.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface TagMapper extends BaseMapper<Tag> {

    @Select("SELECT t.* FROM pp_tag t INNER JOIN pp_article_tag at ON t.id = at.tag_id WHERE at.article_id = #{articleId}")
    List<Tag> selectByArticleId(Long articleId);

    @Select("<script>" +
            "SELECT at.article_id, at.tag_id FROM pp_article_tag at " +
            "WHERE at.article_id IN " +
            "<foreach collection='articleIds' item='id' open='(' separator=',' close=')'>" +
            "#{id}" +
            "</foreach>" +
            "</script>")
    List<ArticleTagPair> selectArticleTagPairs(@Param("articleIds") List<Long> articleIds);

    record ArticleTagPair(Long articleId, Long tagId) {}
}
