package com.pingpang.ai.dto;

import lombok.Data;

import java.util.List;

@Data
public class AiChatRequest {

    private String message;
    private String provider;
    private String model;
    private String apiKey;
    private String apiUrl;
    private List<ChatMessage> history;
    private boolean stream;

    @Data
    public static class ChatMessage {
        private String role;
        private String content;

        public ChatMessage() {}

        public ChatMessage(String role, String content) {
            this.role = role;
            this.content = content;
        }
    }
}
