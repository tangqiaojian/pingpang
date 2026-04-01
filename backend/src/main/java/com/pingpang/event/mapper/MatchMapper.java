package com.pingpang.event.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.pingpang.event.entity.Match;
import java.time.OffsetDateTime;
import java.util.List;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface MatchMapper extends BaseMapper<Match> {

    @Select("""
            <script>
            SELECT
                m.id AS id,
                m.title AS title,
                m.round AS round,
                m.match_type AS matchType,
                m.status AS status,
                m.venue AS venue,
                m.scheduled_at AS scheduledAt,
                t.name AS tournament,
                t.type AS tournamentType,
                p1.id AS player1Id,
                p1.name AS player1Name,
                p1.country AS player1Country,
                p1.country_code AS player1CountryCode,
                p1.avatar AS player1Avatar,
                p1.ranking AS player1Ranking,
                p2.id AS player2Id,
                p2.name AS player2Name,
                p2.country AS player2Country,
                p2.country_code AS player2CountryCode,
                p2.avatar AS player2Avatar,
                p2.ranking AS player2Ranking,
                ms.set_number AS setNumber,
                ms.player1_score AS setPlayer1Score,
                ms.player2_score AS setPlayer2Score
            FROM pp_match m
            LEFT JOIN pp_tournament t ON t.id = m.tournament_id
            LEFT JOIN pp_player p1 ON p1.id = m.player1_id
            LEFT JOIN pp_player p2 ON p2.id = m.player2_id
            LEFT JOIN pp_match_score ms ON ms.match_id = m.id
            <if test="status != null and status != ''">
                WHERE m.status = #{status}
            </if>
            ORDER BY m.scheduled_at ASC, ms.set_number ASC
            </script>
            """)
    List<MatchRow> selectMatchRows(@Param("status") String status);

    static class MatchRow {
        private Long id;
        private String title;
        private String round;
        private String matchType;
        private String tournament;
        private String tournamentType;
        private Long player1Id;
        private String player1Name;
        private String player1Country;
        private String player1CountryCode;
        private String player1Avatar;
        private Integer player1Ranking;
        private Long player2Id;
        private String player2Name;
        private String player2Country;
        private String player2CountryCode;
        private String player2Avatar;
        private Integer player2Ranking;
        private String status;
        private String venue;
        private OffsetDateTime scheduledAt;
        private Integer setNumber;
        private Integer setPlayer1Score;
        private Integer setPlayer2Score;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getRound() { return round; }
        public void setRound(String round) { this.round = round; }
        public String getMatchType() { return matchType; }
        public void setMatchType(String matchType) { this.matchType = matchType; }
        public String getTournament() { return tournament; }
        public void setTournament(String tournament) { this.tournament = tournament; }
        public String getTournamentType() { return tournamentType; }
        public void setTournamentType(String tournamentType) { this.tournamentType = tournamentType; }
        public Long getPlayer1Id() { return player1Id; }
        public void setPlayer1Id(Long player1Id) { this.player1Id = player1Id; }
        public String getPlayer1Name() { return player1Name; }
        public void setPlayer1Name(String player1Name) { this.player1Name = player1Name; }
        public String getPlayer1Country() { return player1Country; }
        public void setPlayer1Country(String player1Country) { this.player1Country = player1Country; }
        public String getPlayer1CountryCode() { return player1CountryCode; }
        public void setPlayer1CountryCode(String player1CountryCode) { this.player1CountryCode = player1CountryCode; }
        public String getPlayer1Avatar() { return player1Avatar; }
        public void setPlayer1Avatar(String player1Avatar) { this.player1Avatar = player1Avatar; }
        public Integer getPlayer1Ranking() { return player1Ranking; }
        public void setPlayer1Ranking(Integer player1Ranking) { this.player1Ranking = player1Ranking; }
        public Long getPlayer2Id() { return player2Id; }
        public void setPlayer2Id(Long player2Id) { this.player2Id = player2Id; }
        public String getPlayer2Name() { return player2Name; }
        public void setPlayer2Name(String player2Name) { this.player2Name = player2Name; }
        public String getPlayer2Country() { return player2Country; }
        public void setPlayer2Country(String player2Country) { this.player2Country = player2Country; }
        public String getPlayer2CountryCode() { return player2CountryCode; }
        public void setPlayer2CountryCode(String player2CountryCode) { this.player2CountryCode = player2CountryCode; }
        public String getPlayer2Avatar() { return player2Avatar; }
        public void setPlayer2Avatar(String player2Avatar) { this.player2Avatar = player2Avatar; }
        public Integer getPlayer2Ranking() { return player2Ranking; }
        public void setPlayer2Ranking(Integer player2Ranking) { this.player2Ranking = player2Ranking; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getVenue() { return venue; }
        public void setVenue(String venue) { this.venue = venue; }
        public OffsetDateTime getScheduledAt() { return scheduledAt; }
        public void setScheduledAt(OffsetDateTime scheduledAt) { this.scheduledAt = scheduledAt; }
        public Integer getSetNumber() { return setNumber; }
        public void setSetNumber(Integer setNumber) { this.setNumber = setNumber; }
        public Integer getSetPlayer1Score() { return setPlayer1Score; }
        public void setSetPlayer1Score(Integer setPlayer1Score) { this.setPlayer1Score = setPlayer1Score; }
        public Integer getSetPlayer2Score() { return setPlayer2Score; }
        public void setSetPlayer2Score(Integer setPlayer2Score) { this.setPlayer2Score = setPlayer2Score; }
    }
}
