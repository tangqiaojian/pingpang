package com.pingpang.video.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.pingpang.video.dto.VideoDTO;
import com.pingpang.video.entity.Video;
import com.pingpang.video.entity.VideoCategory;
import com.pingpang.video.mapper.VideoCategoryMapper;
import com.pingpang.video.mapper.VideoMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VideoServiceImpl implements VideoService {

    private final VideoMapper videoMapper;
    private final VideoCategoryMapper videoCategoryMapper;

    @Override
    public Page<VideoDTO> listVideos(int page, int pageSize, String category) {
        LambdaQueryWrapper<Video> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Video::getStatus, "published");

        if (StringUtils.hasText(category)) {
            VideoCategory cat = videoCategoryMapper.selectOne(
                    new LambdaQueryWrapper<VideoCategory>().eq(VideoCategory::getName, category));
            if (cat != null) {
                wrapper.eq(Video::getCategoryId, cat.getId());
            }
        }

        // Order by publishedAt descending, fallback to createdAt for null publishedAt
        wrapper.orderByDesc(Video::getCreatedAt);

        Page<Video> videoPage = videoMapper.selectPage(new Page<>(page, pageSize), wrapper);

        List<VideoDTO> dtoList = videoPage.getRecords().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());

        Page<VideoDTO> dtoPage = new Page<>(videoPage.getCurrent(), videoPage.getSize(), videoPage.getTotal());
        dtoPage.setRecords(dtoList);
        return dtoPage;
    }

    private VideoDTO toDTO(Video video) {
        VideoDTO dto = new VideoDTO();
        dto.setId(video.getId());
        dto.setTitle(video.getTitle());
        dto.setDescription(video.getDescription());
        dto.setThumbnail(video.getThumbnail());
        dto.setViewCount(video.getViewCount());
        dto.setLikeCount(video.getLikeCount());
        dto.setPublishedAt(video.getPublishedAt());

        // Category
        if (video.getCategoryId() != null) {
            VideoCategory cat = videoCategoryMapper.selectById(video.getCategoryId());
            if (cat != null) {
                dto.setCategory(cat.getName());
            }
        }

        // Duration formatted as HH:MM:SS or MM:SS
        if (video.getDuration() != null && video.getDuration() > 0) {
            int totalSeconds = video.getDuration();
            int hours = totalSeconds / 3600;
            int minutes = (totalSeconds % 3600) / 60;
            int seconds = totalSeconds % 60;
            if (hours > 0) {
                dto.setDuration(String.format("%d:%02d:%02d", hours, minutes, seconds));
            } else {
                dto.setDuration(String.format("%d:%02d", minutes, seconds));
            }
        }

        // Video URL (prefer higher quality)
        if (StringUtils.hasText(video.getUrl1080p())) {
            dto.setVideoUrl(video.getUrl1080p());
        } else if (StringUtils.hasText(video.getUrl720p())) {
            dto.setVideoUrl(video.getUrl720p());
        } else if (StringUtils.hasText(video.getUrl480p())) {
            dto.setVideoUrl(video.getUrl480p());
        } else if (StringUtils.hasText(video.getSourceUrl())) {
            dto.setVideoUrl(video.getSourceUrl());
        }

        return dto;
    }
}
