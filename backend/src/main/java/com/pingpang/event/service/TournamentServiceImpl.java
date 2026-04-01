package com.pingpang.event.service;

import com.pingpang.common.exception.BizException;
import com.pingpang.event.dto.TournamentDTO;
import com.pingpang.event.entity.Tournament;
import com.pingpang.event.mapper.TournamentMapper;
import java.util.List;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class TournamentServiceImpl implements TournamentService {

    private final TournamentMapper tournamentMapper;

    @Override
    public List<TournamentDTO> listTournaments() {
        List<Tournament> tournaments = tournamentMapper.selectList(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<Tournament>()
                        .orderByDesc(Tournament::getStartDate)
        );
        return tournaments.stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    public TournamentDTO getTournamentById(Long id) {
        Tournament tournament = tournamentMapper.selectById(id);
        if (tournament == null) {
            throw new BizException(40401, "Tournament not found");
        }
        return toDTO(tournament);
    }

    private TournamentDTO toDTO(Tournament tournament) {
        TournamentDTO dto = new TournamentDTO();
        dto.setId(tournament.getId());
        dto.setName(tournament.getName());
        dto.setType(tournament.getType());
        dto.setSeason(tournament.getSeason());
        dto.setStartDate(tournament.getStartDate());
        dto.setEndDate(tournament.getEndDate());
        dto.setVenue(tournament.getVenue());
        dto.setCity(tournament.getCity());
        dto.setCountry(tournament.getCountry());
        dto.setLogo(tournament.getLogo());
        dto.setStatus(tournament.getStatus());
        return dto;
    }
}
