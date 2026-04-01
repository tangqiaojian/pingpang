package com.pingpang.event.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.pingpang.event.dto.PlayerDTO;
import com.pingpang.event.entity.Player;
import com.pingpang.event.mapper.PlayerMapper;
import com.pingpang.event.service.PlayerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PlayerServiceImpl implements PlayerService {

    private final PlayerMapper playerMapper;

    @Override
    public List<PlayerDTO> listPlayers() {
        List<Player> players = playerMapper.selectList(
                new LambdaQueryWrapper<Player>()
                        .eq(Player::getStatus, 1)
                        .orderByAsc(Player::getRanking)
        );
        return players.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    public List<Player> listActivePlayers() {
        return playerMapper.selectList(
                new LambdaQueryWrapper<Player>()
                        .eq(Player::getStatus, 1)
                        .orderByAsc(Player::getRanking)
        );
    }

    @Override
    public List<Player> listPlayersByCountry(String country) {
        return playerMapper.selectList(
                new LambdaQueryWrapper<Player>()
                        .eq(Player::getStatus, 1)
                        .eq(Player::getCountry, country)
                        .orderByAsc(Player::getRanking)
        );
    }

    @Override
    public Player getPlayerById(Long id) {
        return playerMapper.selectById(id);
    }

    private PlayerDTO convertToDTO(Player player) {
        PlayerDTO dto = new PlayerDTO();
        dto.setId(player.getId());
        dto.setName(player.getName());
        dto.setNameEn(player.getNameEn());
        dto.setCountry(player.getCountry());
        dto.setCountryCode(player.getCountryCode());
        dto.setAvatar(player.getAvatar());
        dto.setGender(player.getGender());
        dto.setRanking(player.getRanking());
        return dto;
    }
}
