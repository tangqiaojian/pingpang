package com.pingpang.common.config;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1/admin/diag")
public class DatabaseDiagController {

    private final JdbcTemplate jdbcTemplate;

    public DatabaseDiagController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/row-counts")
    public Map<String, Object> getRowCounts() {
        String[] tables = {"pp_user", "pp_category", "pp_tag", "pp_article", "pp_article_tag",
                          "pp_comment", "pp_article_like", "pp_tournament", "pp_player", 
                          "pp_match", "pp_match_score", "pp_video", "pp_video_category"};
        
        Map<String, Object> result = new LinkedHashMap<>();
        for (String table : tables) {
            try {
                Integer count = jdbcTemplate.queryForObject("SELECT count(*) FROM " + table, Integer.class);
                result.put(table, count != null ? count : 0);
            } catch (Exception e) {
                result.put(table + "_error", Integer.valueOf(-1));
            }
        }
        return result;
    }

    @GetMapping("/fk-checks")
    public Map<String, Object> getFkChecks() {
        Map<String, Object> result = new LinkedHashMap<>();
        
        result.put("orphan_article_category", jdbcTemplate.queryForObject(
            "SELECT count(*) FROM pp_article a LEFT JOIN pp_category c ON a.category_id = c.id WHERE c.id IS NULL", Integer.class));
        result.put("orphan_article_author", jdbcTemplate.queryForObject(
            "SELECT count(*) FROM pp_article a LEFT JOIN pp_user u ON a.author_id = u.id WHERE u.id IS NULL", Integer.class));
        result.put("orphan_comment_article", jdbcTemplate.queryForObject(
            "SELECT count(*) FROM pp_comment c LEFT JOIN pp_article a ON c.article_id = a.id WHERE a.id IS NULL", Integer.class));
        result.put("orphan_match_tournament", jdbcTemplate.queryForObject(
            "SELECT count(*) FROM pp_match m LEFT JOIN pp_tournament t ON m.tournament_id = t.id WHERE t.id IS NULL", Integer.class));
        result.put("orphan_score_match", jdbcTemplate.queryForObject(
            "SELECT count(*) FROM pp_match_score ms LEFT JOIN pp_match m ON ms.match_id = m.id WHERE m.id IS NULL", Integer.class));
        result.put("orphan_video_category", jdbcTemplate.queryForObject(
            "SELECT count(*) FROM pp_video v LEFT JOIN pp_video_category vc ON v.category_id = vc.id WHERE vc.id IS NULL", Integer.class));
        
        return result;
    }

    @GetMapping("/data-quality")
    public Map<String, Object> getDataQuality() {
        Map<String, Object> result = new LinkedHashMap<>();
        
        try {
            List<Map<String, Object>> nullPasswords = jdbcTemplate.queryForList(
                "SELECT id, username, email FROM pp_user WHERE password_hash IS NULL");
            result.put("null_passwords", nullPasswords);
        } catch (Exception e) {
            result.put("null_passwords_error", e.getMessage());
        }
        
        try {
            List<Map<String, Object>> dupUsers = jdbcTemplate.queryForList(
                "SELECT username, count(*) as cnt FROM pp_user GROUP BY username HAVING count(*) > 1");
            result.put("duplicate_usernames", dupUsers);
        } catch (Exception e) {
            result.put("duplicate_usernames_error", e.getMessage());
        }
        
        try {
            List<Map<String, Object>> dupEmails = jdbcTemplate.queryForList(
                "SELECT email, count(*) as cnt FROM pp_user GROUP BY email HAVING count(*) > 1");
            result.put("duplicate_emails", dupEmails);
        } catch (Exception e) {
            result.put("duplicate_emails_error", e.getMessage());
        }
        
        try {
            List<Map<String, Object>> likeCounts = jdbcTemplate.queryForList(
                "SELECT a.id, a.like_count, (SELECT count(*) FROM pp_article_like al WHERE al.article_id = a.id) as actual_likes FROM pp_article a ORDER BY a.id");
            result.put("like_count_mismatches", likeCounts);
        } catch (Exception e) {
            result.put("like_count_error", e.getMessage());
        }
        
        try {
            List<Map<String, Object>> commentCounts = jdbcTemplate.queryForList(
                "SELECT a.id, a.comment_count, (SELECT count(*) FROM pp_comment c WHERE c.article_id = a.id) as actual_comments FROM pp_article a ORDER BY a.id");
            result.put("comment_count_mismatches", commentCounts);
        } catch (Exception e) {
            result.put("comment_count_error", e.getMessage());
        }
        
        try {
            List<Map<String, Object>> negCounts = jdbcTemplate.queryForList(
                "SELECT id FROM pp_article WHERE view_count < 0 OR like_count < 0 OR comment_count < 0");
            result.put("negative_counts", negCounts);
        } catch (Exception e) {
            result.put("negative_counts_error", e.getMessage());
        }
        
        try {
            List<Map<String, Object>> invalidStatus = jdbcTemplate.queryForList(
                "SELECT id, status FROM pp_match WHERE status NOT IN ('upcoming', 'live', 'finished')");
            result.put("invalid_match_status", invalidStatus);
        } catch (Exception e) {
            result.put("invalid_match_status_error", e.getMessage());
        }
        
        return result;
    }
}
