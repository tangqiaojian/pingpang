package com.pingpang.common.service;

import com.pingpang.common.dto.SearchResultDTO;

public interface SearchService {

    SearchResultDTO search(String keyword, int limit);
}
