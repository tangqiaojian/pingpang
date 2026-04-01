package com.pingpang.common.result;

import lombok.Data;

import java.util.List;

@Data
public class PageResult<T> {

    private List<T> items;
    private Pagination pagination;

    public PageResult(List<T> items, long total, int page, int pageSize) {
        this.items = items;
        this.pagination = new Pagination(page, pageSize, total);
    }

    @Data
    public static class Pagination {
        private int page;
        private int pageSize;
        private long total;
        private int totalPages;

        public Pagination(int page, int pageSize, long total) {
            this.page = page;
            this.pageSize = pageSize;
            this.total = total;
            this.totalPages = pageSize > 0 ? (int) Math.ceil((double) total / pageSize) : 0;
        }
    }
}
