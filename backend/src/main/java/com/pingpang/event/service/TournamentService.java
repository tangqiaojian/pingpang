package com.pingpang.event.service;

import com.pingpang.event.dto.TournamentDTO;

import java.util.List;

public interface TournamentService {

    List<TournamentDTO> listTournaments();

    TournamentDTO getTournamentById(Long id);
}
