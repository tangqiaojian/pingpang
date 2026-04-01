package com.pingpang.event.service;

import com.pingpang.event.dto.MatchDTO;
import com.pingpang.event.mapper.MatchMapper;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MatchServiceImpl implements MatchService {

    private static final long CACHE_TTL_MILLIS = 15_000L;

    private final MatchMapper matchMapper;
    private final Map<String, CacheEntry> cache = new ConcurrentHashMap<>();

    @Override
    public List<MatchDTO> listMatches(String status) {
        String cacheKey = status == null ? "__all__" : status;
        CacheEntry cached = cache.get(cacheKey);
        long now = System.currentTimeMillis();
        if (cached != null && cached.expiresAt >= now) {
            return cached.matches;
        }

        List<MatchMapper.MatchRow> rows = matchMapper.selectMatchRows(status);
        if (rows.isEmpty()) {
            List<MatchDTO> empty = List.of();
            cache.put(cacheKey, new CacheEntry(empty, now + CACHE_TTL_MILLIS));
            return empty;
        }

        Map<Long, MatchDTO> matches = new LinkedHashMap<>();
        Map<Long, int[]> totals = new LinkedHashMap<>();

        for (MatchMapper.MatchRow row : rows) {
            MatchDTO dto = matches.computeIfAbsent(row.getId(), ignored -> {
                MatchDTO created = new MatchDTO();
                created.setId(row.getId());
                created.setTitle(row.getTitle());
                created.setRound(row.getRound());
                created.setMatchType(row.getMatchType());
                created.setTournament(row.getTournament());
                created.setTournamentType(row.getTournamentType());
                created.setPlayer1(toPlayerDTO(
                        row.getPlayer1Id(),
                        row.getPlayer1Name(),
                        row.getPlayer1Country(),
                        row.getPlayer1CountryCode(),
                        row.getPlayer1Avatar(),
                        row.getPlayer1Ranking()
                ));
                created.setPlayer2(toPlayerDTO(
                        row.getPlayer2Id(),
                        row.getPlayer2Name(),
                        row.getPlayer2Country(),
                        row.getPlayer2CountryCode(),
                        row.getPlayer2Avatar(),
                        row.getPlayer2Ranking()
                ));
                created.setStatus(row.getStatus());
                created.setVenue(row.getVenue());
                created.setScheduledAt(row.getScheduledAt());
                return created;
            });

            if (row.getSetNumber() != null) {
                MatchDTO.ScoreDTO score = dto.getScore();
                if (score == null) {
                    score = new MatchDTO.ScoreDTO();
                    score.setSets(new ArrayList<>());
                    dto.setScore(score);
                    totals.put(row.getId(), new int[2]);
                }

                MatchDTO.ScoreDTO.SetDTO setDTO = new MatchDTO.ScoreDTO.SetDTO();
                setDTO.setPlayer1Score(row.getSetPlayer1Score());
                setDTO.setPlayer2Score(row.getSetPlayer2Score());
                score.getSets().add(setDTO);

                int[] total = totals.computeIfAbsent(row.getId(), ignored -> new int[2]);
                total[0] += row.getSetPlayer1Score() == null ? 0 : row.getSetPlayer1Score();
                total[1] += row.getSetPlayer2Score() == null ? 0 : row.getSetPlayer2Score();
                score.setTotal(total);
            }
        }

        List<MatchDTO> result = Collections.unmodifiableList(new ArrayList<>(matches.values()));
        cache.put(cacheKey, new CacheEntry(result, now + CACHE_TTL_MILLIS));
        return result;
    }

    @Override
    public List<MatchDTO> listLiveMatches() {
        return listMatches("live");
    }

    private MatchDTO.PlayerDTO toPlayerDTO(
            Long id,
            String name,
            String country,
            String countryCode,
            String avatar,
            Integer ranking
    ) {
        if (id == null) {
            return null;
        }
        MatchDTO.PlayerDTO dto = new MatchDTO.PlayerDTO();
        dto.setId(id);
        dto.setName(name);
        dto.setCountry(country);
        dto.setCountryCode(countryCode);
        dto.setAvatar(avatar);
        dto.setRanking(ranking);
        return dto;
    }

    private record CacheEntry(List<MatchDTO> matches, long expiresAt) {}
}
