package com.pingpang.event.service;

import com.pingpang.event.dto.PlayerDTO;
import com.pingpang.event.entity.Player;

import java.util.List;

/**
 * 球员服务接口
 */
public interface PlayerService {

    /**
     * 获取所有球员列表
     *
     * @return 球员DTO列表
     */
    List<PlayerDTO> listPlayers();

    /**
     * 获取所有活跃球员列表
     *
     * @return 活跃球员列表
     */
    List<Player> listActivePlayers();

    /**
     * 根据国家获取球员列表
     *
     * @param country 国家名称
     * @return 该国家的球员列表
     */
    List<Player> listPlayersByCountry(String country);

    /**
     * 根据ID获取球员详情
     *
     * @param id 球员ID
     * @return 球员信息
     */
    Player getPlayerById(Long id);
}
