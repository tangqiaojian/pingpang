package com.pingpang.ai.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pingpang.ai.dto.AiChatRequest;
import com.pingpang.ai.dto.AiChatResponse;
import com.pingpang.common.exception.BizException;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestTemplate;

@Slf4j
@Service
@RequiredArgsConstructor
public class AiProxyService {

    private static final String DEFAULT_PROVIDER = "zhipu";
    private static final String DEFAULT_MODEL = "glm-4-flash";
    private static final String DEFAULT_SYSTEM_PROMPT =
            "你是 PingPang Forum 的 AI 创作助手，专注于乒乓球领域内容创作。"
                    + "请用专业、准确、清晰的中文帮助用户完成写作、润色、分析和选题。";
    private static final int MAX_HISTORY_MESSAGES = 8;
    private static final int MAX_HISTORY_CHARS = 6000;
    private static final long RESPONSE_CACHE_TTL_MILLIS = 30_000L;

    private final ObjectMapper objectMapper;
    private final RestTemplate restTemplate;
    private final Map<String, CacheEntry> responseCache = new ConcurrentHashMap<>();

    public AiChatResponse chat(AiChatRequest request) {
        String provider = StringUtils.hasText(request.getProvider()) ? request.getProvider().trim() : DEFAULT_PROVIDER;
        String model = StringUtils.hasText(request.getModel()) ? request.getModel().trim() : DEFAULT_MODEL;
        String apiKey = request.getApiKey();
        String apiUrl = resolveApiUrl(provider, request.getApiUrl());
        String message = request.getMessage() == null ? "" : request.getMessage().trim();

        if (!StringUtils.hasText(apiKey)) {
            throw new BizException(400, "API key is required");
        }
        if (!StringUtils.hasText(message)) {
            throw new BizException(400, "Message is required");
        }

        List<AiChatRequest.ChatMessage> optimizedHistory = optimizeHistory(request.getHistory(), message);
        String cacheKey = buildCacheKey(provider, model, apiUrl, optimizedHistory, message);
        AiChatResponse cached = getCachedResponse(cacheKey);
        if (cached != null) {
            return cached;
        }

        try {
            HttpHeaders headers = buildHeaders(provider, apiKey);
            String body = buildRequestBody(model, message, optimizedHistory);

            HttpEntity<String> entity = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.exchange(apiUrl, HttpMethod.POST, entity, String.class);

            if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
                log.error("AI API error: provider={}, url={}, status={}, body={}", provider, apiUrl, response.getStatusCode(), response.getBody());
                throw new BizException(502, "AI service returned an error");
            }

            String content = extractContent(response.getBody());
            AiChatResponse aiResponse = AiChatResponse.of(content, provider, model);
            responseCache.put(cacheKey, new CacheEntry(aiResponse, System.currentTimeMillis() + RESPONSE_CACHE_TTL_MILLIS));
            evictExpiredCacheEntries();
            return aiResponse;
        } catch (BizException e) {
            throw e;
        } catch (Exception e) {
            log.error("AI proxy error: provider={}, model={}, url={}", provider, model, apiUrl, e);
            throw new BizException(502, "Failed to communicate with AI service");
        }
    }

    private String resolveApiUrl(String provider, String customApiUrl) {
        if (StringUtils.hasText(customApiUrl)) {
            return validateApiUrl(customApiUrl.trim());
        }
        return switch (provider) {
            case "zhipu" -> "https://open.bigmodel.cn/api/paas/v4/chat/completions";
            case "wenxin" -> "https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/completions";
            case "tongyi" -> "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions";
            case "custom" -> throw new BizException(400, "API URL is required for custom provider");
            default -> throw new BizException(400, "Unsupported AI provider: " + provider);
        };
    }

    private String validateApiUrl(String apiUrl) {
        try {
            URI uri = URI.create(apiUrl);
            String scheme = uri.getScheme();
            if (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme)) {
                throw new BizException(400, "API URL must start with http:// or https://");
            }
            if (!StringUtils.hasText(uri.getHost())) {
                throw new BizException(400, "API URL host is required");
            }
            return apiUrl;
        } catch (IllegalArgumentException e) {
            throw new BizException(400, "Invalid API URL");
        }
    }

    private HttpHeaders buildHeaders(String provider, String apiKey) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey.trim());
        headers.set(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE);
        if ("tongyi".equals(provider)) {
            headers.set("X-DashScope-SSE", "disable");
        }
        return headers;
    }

    private List<AiChatRequest.ChatMessage> optimizeHistory(List<AiChatRequest.ChatMessage> history, String message) {
        if (history == null || history.isEmpty()) {
            return List.of();
        }

        List<AiChatRequest.ChatMessage> normalized = history.stream()
                .filter(item -> item != null && StringUtils.hasText(item.getRole()) && StringUtils.hasText(item.getContent()))
                .map(this::normalizeMessage)
                .filter(item -> item != null)
                .toList();

        if (normalized.isEmpty()) {
            return List.of();
        }

        List<AiChatRequest.ChatMessage> recent = normalized.size() > MAX_HISTORY_MESSAGES
                ? normalized.subList(normalized.size() - MAX_HISTORY_MESSAGES, normalized.size())
                : normalized;

        List<AiChatRequest.ChatMessage> bounded = new ArrayList<>();
        int totalChars = message.length();
        for (int i = recent.size() - 1; i >= 0; i--) {
            AiChatRequest.ChatMessage item = recent.get(i);
            int nextChars = totalChars + item.getContent().length();
            if (!bounded.isEmpty() && nextChars > MAX_HISTORY_CHARS) {
                break;
            }
            bounded.add(item);
            totalChars = nextChars;
        }

        bounded.sort(Comparator.comparingInt(recent::indexOf));
        if (!bounded.isEmpty()) {
            AiChatRequest.ChatMessage last = bounded.get(bounded.size() - 1);
            if ("user".equals(last.getRole()) && message.equals(last.getContent())) {
                bounded.remove(bounded.size() - 1);
            }
        }
        return List.copyOf(bounded);
    }

    private AiChatRequest.ChatMessage normalizeMessage(AiChatRequest.ChatMessage source) {
        String role = source.getRole().trim().toLowerCase();
        if (!"user".equals(role) && !"assistant".equals(role) && !"system".equals(role)) {
            return null;
        }
        AiChatRequest.ChatMessage item = new AiChatRequest.ChatMessage();
        item.setRole(role);
        item.setContent(source.getContent().trim());
        return item;
    }

    private String buildRequestBody(String model, String message, List<AiChatRequest.ChatMessage> history) {
        try {
            ObjectNode root = objectMapper.createObjectNode();
            root.put("model", model);
            root.put("stream", false);

            ArrayNode messages = root.putArray("messages");
            ObjectNode systemMsg = messages.addObject();
            systemMsg.put("role", "system");
            systemMsg.put("content", DEFAULT_SYSTEM_PROMPT);

            for (AiChatRequest.ChatMessage item : history) {
                ObjectNode historyMsg = messages.addObject();
                historyMsg.put("role", item.getRole());
                historyMsg.put("content", item.getContent());
            }

            ObjectNode userMsg = messages.addObject();
            userMsg.put("role", "user");
            userMsg.put("content", message);

            return objectMapper.writeValueAsString(root);
        } catch (Exception e) {
            throw new BizException(500, "Failed to build request body");
        }
    }

    private String extractContent(String responseBody) {
        try {
            JsonNode root = objectMapper.readTree(responseBody);
            JsonNode choices = root.path("choices");
            if (choices.isArray() && !choices.isEmpty()) {
                JsonNode messageNode = choices.get(0).path("message");
                JsonNode contentNode = messageNode.path("content");
                if (contentNode.isTextual()) {
                    return contentNode.asText();
                }
                if (contentNode.isArray()) {
                    StringBuilder builder = new StringBuilder();
                    for (JsonNode item : contentNode) {
                        JsonNode textNode = item.path("text");
                        if (textNode.isTextual()) {
                            if (!builder.isEmpty()) {
                                builder.append('\n');
                            }
                            builder.append(textNode.asText());
                        }
                    }
                    if (!builder.isEmpty()) {
                        return builder.toString();
                    }
                }
            }

            JsonNode outputText = root.path("output_text");
            if (outputText.isTextual()) {
                return outputText.asText();
            }

            throw new BizException(502, "Unexpected AI response format");
        } catch (BizException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to parse AI response: {}", responseBody, e);
            throw new BizException(502, "Failed to parse AI response");
        }
    }

    private String buildCacheKey(
            String provider,
            String model,
            String apiUrl,
            List<AiChatRequest.ChatMessage> history,
            String message
    ) {
        try {
            ObjectNode payload = objectMapper.createObjectNode();
            payload.put("provider", provider);
            payload.put("model", model);
            payload.put("apiUrl", apiUrl);
            payload.put("message", message);
            ArrayNode historyNode = payload.putArray("history");
            for (AiChatRequest.ChatMessage item : history) {
                ObjectNode node = historyNode.addObject();
                node.put("role", item.getRole());
                node.put("content", item.getContent());
            }

            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(objectMapper.writeValueAsString(payload).getBytes(StandardCharsets.UTF_8));
            StringBuilder builder = new StringBuilder();
            for (byte value : hash) {
                builder.append(String.format("%02x", value));
            }
            return builder.toString();
        } catch (Exception e) {
            throw new BizException(500, "Failed to build cache key");
        }
    }

    private AiChatResponse getCachedResponse(String cacheKey) {
        CacheEntry entry = responseCache.get(cacheKey);
        long now = System.currentTimeMillis();
        if (entry == null) {
            return null;
        }
        if (entry.expiresAt < now) {
            responseCache.remove(cacheKey);
            return null;
        }
        return entry.response;
    }

    private void evictExpiredCacheEntries() {
        long now = System.currentTimeMillis();
        responseCache.entrySet().removeIf(entry -> entry.getValue().expiresAt < now);
    }

    private record CacheEntry(AiChatResponse response, long expiresAt) {}
}
