package com.pingpang.event.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.pingpang.event.entity.MatchScore;
import java.util.List;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface MatchScoreMapper extends BaseMapper<MatchScore> {

    @Select("""
            <script>
            SELECT id, match_id AS matchId, set_number AS setNumber, player1_score AS player1Score, player2_score AS player2Score, created_at AS createdAt
            FROM pp_match_score
            WHERE match_id IN
            <foreach collection='matchIds' item='matchId' open='(' separator=',' close=')'>
                #{matchId}
            </foreach>
            ORDER BY match_id ASC, set_number ASC
            </script>
            """)
    List<MatchScore> selectByMatchIds(@Param("matchIds") List<Long> matchIds);
}
