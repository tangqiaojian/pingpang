package com.pingpang.event.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.pingpang.event.entity.Tournament;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface TournamentMapper extends BaseMapper<Tournament> {
}
