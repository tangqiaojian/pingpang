package com.pingpang.ai.dto;

import lombok.Data;

@Data
public class AiChatResponse {

    private String content;
    private String provider;
    private String model;
    private long timestamp;

    public static AiChatResponse of(String content, String provider, String model) {
        AiChatResponse response = new AiChatResponse();
        response.setContent(content);
        response.setProvider(provider);
        response.setModel(model);
        response.setTimestamp(System.currentTimeMillis());
        return response;
    }
}
