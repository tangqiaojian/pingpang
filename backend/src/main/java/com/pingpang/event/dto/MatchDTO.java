package com.pingpang.event.dto;

import lombok.Data;

import java.time.OffsetDateTime;
import java.util.List;

@Data
public class MatchDTO {

    private Long id;
    private String title;
    private String round;
    private String matchType;
    private String tournament;
    private String tournamentType;
    private PlayerDTO player1;
    private PlayerDTO player2;
    private String status;
    private String venue;
    private OffsetDateTime scheduledAt;
    private ScoreDTO score;

    @Data
    public static class PlayerDTO {
        private Long id;
        private String name;
        private String country;
        private String countryCode;
        private String avatar;
        private Integer ranking;
    }

    @Data
    public static class ScoreDTO {
        private List<SetDTO> sets;
        private int[] total;

        @Data
        public static class SetDTO {
            private int player1Score;
            private int player2Score;
        }
    }
}
