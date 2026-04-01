package com.pingpang.forum.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.pingpang.forum.dto.ArticleDTO;

public interface ArticleService {

    Page<ArticleDTO> listArticles(int page, int pageSize, String category, String keyword);

    ArticleDTO getArticleById(Long id);
}
