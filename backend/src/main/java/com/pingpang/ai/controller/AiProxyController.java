package com.pingpang.ai.controller;

import com.pingpang.ai.dto.AiChatRequest;
import com.pingpang.ai.dto.AiChatResponse;
import com.pingpang.ai.service.AiProxyService;
import com.pingpang.common.result.R;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/ai")
@RequiredArgsConstructor
public class AiProxyController {

    private final AiProxyService aiProxyService;

    @PostMapping("/chat")
    public R<AiChatResponse> chat(@RequestBody AiChatRequest request) {
        return R.ok(aiProxyService.chat(request));
    }
}
