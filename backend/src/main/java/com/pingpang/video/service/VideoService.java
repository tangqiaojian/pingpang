package com.pingpang.video.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.pingpang.video.dto.VideoDTO;

public interface VideoService {

    Page<VideoDTO> listVideos(int page, int pageSize, String category);
}
