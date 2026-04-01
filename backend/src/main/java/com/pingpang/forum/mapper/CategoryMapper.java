package com.pingpang.forum.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.pingpang.forum.entity.Category;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface CategoryMapper extends BaseMapper<Category> {
}
