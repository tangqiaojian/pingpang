package com.pingpang.common.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.pingpang.common.dto.SearchResultDTO;
import com.pingpang.event.entity.Match;
import com.pingpang.event.entity.Player;
import com.pingpang.event.entity.Tournament;
import com.pingpang.event.mapper.MatchMapper;
import com.pingpang.event.mapper.PlayerMapper;
import com.pingpang.event.mapper.TournamentMapper;
import com.pingpang.forum.entity.Article;
import com.pingpang.forum.entity.Category;
import com.pingpang.forum.mapper.ArticleMapper;
import com.pingpang.forum.mapper.CategoryMapper;
import com.pingpang.video.entity.Video;
import com.pingpang.video.mapper.VideoMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SearchServiceImpl implements SearchService {

    private final ArticleMapper articleMapper;
    private final CategoryMapper categoryMapper;
    private final MatchMapper matchMapper;
    private final TournamentMapper tournamentMapper;
    private final PlayerMapper playerMapper;
    private final VideoMapper videoMapper;

    @Override
    public SearchResultDTO search(String keyword, int limit) {
        if (!StringUtils.hasText(keyword)) {
            return emptyResult();
        }

        if (limit <= 0 || limit > 20) {
            limit = 10;
        }

        // MyBatis-Plus .like() already wraps in %pattern%
        // so we just pass the raw keyword

        // Search articles
        LambdaQueryWrapper<Article> articleWrapper = new LambdaQueryWrapper<>();
        articleWrapper.eq(Article::getStatus, "published")
                .and(w -> w.like(Article::getTitle, keyword)
                        .or().like(Article::getExcerpt, keyword))
                .orderByDesc(Article::getPublishedAt)
                .last("LIMIT " + limit);
        List<Article> articles = articleMapper.selectList(articleWrapper);

        // Category name lookup cache
        List<Category> categories = categoryMapper.selectList(null);
        Map<Long, String> categoryNameMap = categories.stream()
                .collect(Collectors.toMap(category -> category.getId().longValue(), Category::getName));

        List<SearchResultDTO.ArticleItem> articleItems = articles.stream()
                .map(a -> SearchResultDTO.ArticleItem.of(
                        a.getId(),
                        a.getTitle(),
                        a.getExcerpt(),
                        a.getCoverImage(),
                        categoryNameMap.getOrDefault(a.getCategoryId(), null),
                        a.getPublishedAt() != null ? a.getPublishedAt().toString() : null
                ))
                .toList();

        // Search matches
        LambdaQueryWrapper<Match> matchWrapper = new LambdaQueryWrapper<>();
        matchWrapper.like(Match::getTitle, keyword)
                .orderByDesc(Match::getScheduledAt)
                .last("LIMIT " + limit);
        List<Match> matches = matchMapper.selectList(matchWrapper);

        // Tournament name lookup cache
        List<Tournament> tournaments = tournamentMapper.selectList(null);
        Map<Long, String> tournamentNameMap = tournaments.stream()
                .collect(Collectors.toMap(Tournament::getId, Tournament::getName));

        // Player name lookup cache
        List<Player> allPlayers = playerMapper.selectList(null);
        Map<Long, String> playerNameMap = allPlayers.stream()
                .collect(Collectors.toMap(Player::getId, Player::getName));

        List<SearchResultDTO.MatchItem> matchItems = matches.stream()
                .map(m -> SearchResultDTO.MatchItem.of(
                        m.getId(),
                        m.getTitle(),
                        tournamentNameMap.getOrDefault(m.getTournamentId(), null),
                        playerNameMap.getOrDefault(m.getPlayer1Id(), null),
                        playerNameMap.getOrDefault(m.getPlayer2Id(), null),
                        m.getStatus(),
                        m.getScheduledAt() != null ? m.getScheduledAt().toString() : null
                ))
                .toList();

        // Search players
        LambdaQueryWrapper<Player> playerWrapper = new LambdaQueryWrapper<>();
        playerWrapper.and(w -> w.like(Player::getName, "%" + keyword + "%")
                        .or().like(Player::getNameEn, "%" + keyword + "%"))
                .orderByAsc(Player::getRanking)
                .last("LIMIT " + limit);
        List<Player> players = playerMapper.selectList(playerWrapper);

        List<SearchResultDTO.PlayerItem> playerItems = players.stream()
                .map(p -> SearchResultDTO.PlayerItem.of(
                        p.getId(),
                        p.getName(),
                        p.getCountry(),
                        p.getCountryCode(),
                        p.getAvatar(),
                        p.getRanking()
                ))
                .toList();

        // Search videos
        LambdaQueryWrapper<Video> videoWrapper = new LambdaQueryWrapper<>();
        videoWrapper.eq(Video::getStatus, "published")
                .and(w -> w.like(Video::getTitle, "%" + keyword + "%")
                        .or().like(Video::getDescription, "%" + keyword + "%"))
                .orderByDesc(Video::getPublishedAt)
                .last("LIMIT " + limit);
        List<Video> videos = videoMapper.selectList(videoWrapper);

        List<SearchResultDTO.VideoItem> videoItems = videos.stream()
                .map(v -> SearchResultDTO.VideoItem.of(
                        v.getId(),
                        v.getTitle(),
                        v.getThumbnail(),
                        v.getDuration(),
                        v.getViewCount(),
                        v.getPublishedAt() != null ? v.getPublishedAt().toString() : null
                ))
                .toList();

        SearchResultDTO result = new SearchResultDTO();
        result.setArticles(articleItems);
        result.setMatches(matchItems);
        result.setPlayers(playerItems);
        result.setVideos(videoItems);
        result.setTotalHits(articleItems.size() + matchItems.size()
                + playerItems.size() + videoItems.size());
        return result;
    }

    private SearchResultDTO emptyResult() {
        SearchResultDTO result = new SearchResultDTO();
        result.setArticles(List.of());
        result.setMatches(List.of());
        result.setPlayers(List.of());
        result.setVideos(List.of());
        result.setTotalHits(0);
        return result;
    }
}
