package com.pingpang.forum.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.pingpang.forum.entity.Article;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface ArticleMapper extends BaseMapper<Article> {

    @Select("SELECT * FROM pp_article WHERE id = #{id} FOR UPDATE")
    Article selectByIdForUpdate(Long id);
}
