package com.pingpang.common.dto;

import lombok.Data;

import java.util.List;

@Data
public class SearchResultDTO {

    private List<ArticleItem> articles;
    private List<MatchItem> matches;
    private List<PlayerItem> players;
    private List<VideoItem> videos;
    private int totalHits;

    @Data
    public static class ArticleItem {
        private Long id;
        private String title;
        private String excerpt;
        private String coverImage;
        private String category;
        private String publishedAt;

        public static ArticleItem of(Long id, String title, String excerpt,
                                     String coverImage, String category, String publishedAt) {
            ArticleItem item = new ArticleItem();
            item.setId(id);
            item.setTitle(title);
            item.setExcerpt(excerpt);
            item.setCoverImage(coverImage);
            item.setCategory(category);
            item.setPublishedAt(publishedAt);
            return item;
        }
    }

    @Data
    public static class MatchItem {
        private Long id;
        private String title;
        private String tournament;
        private String player1Name;
        private String player2Name;
        private String status;
        private String scheduledAt;

        public static MatchItem of(Long id, String title, String tournament,
                                   String player1Name, String player2Name,
                                   String status, String scheduledAt) {
            MatchItem item = new MatchItem();
            item.setId(id);
            item.setTitle(title);
            item.setTournament(tournament);
            item.setPlayer1Name(player1Name);
            item.setPlayer2Name(player2Name);
            item.setStatus(status);
            item.setScheduledAt(scheduledAt);
            return item;
        }
    }

    @Data
    public static class PlayerItem {
        private Long id;
        private String name;
        private String country;
        private String countryCode;
        private String avatar;
        private Integer ranking;

        public static PlayerItem of(Long id, String name, String country,
                                    String countryCode, String avatar, Integer ranking) {
            PlayerItem item = new PlayerItem();
            item.setId(id);
            item.setName(name);
            item.setCountry(country);
            item.setCountryCode(countryCode);
            item.setAvatar(avatar);
            item.setRanking(ranking);
            return item;
        }
    }

    @Data
    public static class VideoItem {
        private Long id;
        private String title;
        private String thumbnail;
        private Integer duration;
        private Integer viewCount;
        private String publishedAt;

        public static VideoItem of(Long id, String title, String thumbnail,
                                   Integer duration, Integer viewCount, String publishedAt) {
            VideoItem item = new VideoItem();
            item.setId(id);
            item.setTitle(title);
            item.setThumbnail(thumbnail);
            item.setDuration(duration);
            item.setViewCount(viewCount);
            item.setPublishedAt(publishedAt);
            return item;
        }
    }
}
