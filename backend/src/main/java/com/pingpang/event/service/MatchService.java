package com.pingpang.event.service;

import com.pingpang.event.dto.MatchDTO;

import java.util.List;

public interface MatchService {

    List<MatchDTO> listMatches(String status);

    List<MatchDTO> listLiveMatches();
}
