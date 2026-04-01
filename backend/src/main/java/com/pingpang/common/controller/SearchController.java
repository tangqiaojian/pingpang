package com.pingpang.common.controller;

import com.pingpang.common.dto.SearchResultDTO;
import com.pingpang.common.result.R;
import com.pingpang.common.service.SearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/search")
@RequiredArgsConstructor
public class SearchController {

    private final SearchService searchService;

    @GetMapping
    public R<SearchResultDTO> search(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "10") int limit) {

        if (limit > 20) {
            limit = 20;
        }

        return R.ok(searchService.search(keyword, limit));
    }
}
