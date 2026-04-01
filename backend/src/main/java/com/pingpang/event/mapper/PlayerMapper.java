package com.pingpang.event.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.pingpang.event.entity.Player;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface PlayerMapper extends BaseMapper<Player> {
}
