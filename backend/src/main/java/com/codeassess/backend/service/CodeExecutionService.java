package com.codeassess.backend.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.HttpStatusCodeException;

import java.util.HashMap;
import java.util.Map;

@Service
public class CodeExecutionService {

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public Map<String, Object> runCode(String sourceCode, String stdin) {

        String url = "https://ce.judge0.com/submissions?base64_encoded=false&wait=true";

        Map<String, Object> request = new HashMap<>();
        request.put("source_code", sourceCode);
        request.put("language_id", 91);
        request.put("stdin", stdin);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity =
                new HttpEntity<>(request, headers);

        try {
            ResponseEntity<String> response =
                    restTemplate.postForEntity(url, entity, String.class);

            return objectMapper.readValue(
                    response.getBody(),
                    new TypeReference<Map<String, Object>>() {}
            );

        } catch (HttpStatusCodeException e) {

            try {
                return objectMapper.readValue(
                        e.getResponseBodyAsString(),
                        new TypeReference<Map<String, Object>>() {}
                );
            } catch (Exception ex) {
                return Map.of("error", e.getResponseBodyAsString());
            }

        } catch (Exception e) {
            return Map.of("error", e.getMessage());
        }
    }
}