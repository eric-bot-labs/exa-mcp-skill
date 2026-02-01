package com.ericbot.travelbot;

import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Minimal webhook endpoint placeholder.
 *
 * In production you should:
 * - Validate Telegram secret token header
 * - Parse Update payload into typed DTOs
 * - Maintain user conversation state (Redis/Postgres)
 * - Call your planner service (LLM + templates)
 */
@RestController
@RequestMapping("/telegram")
public class TelegramWebhookController {

  private final String webhookSecret;

  public TelegramWebhookController(@Value("${telegram.webhookSecret}") String webhookSecret) {
    this.webhookSecret = webhookSecret;
  }

  @PostMapping("/webhook")
  public ResponseEntity<?> webhook(
      @RequestHeader(value = "X-Telegram-Bot-Api-Secret-Token", required = false) String secretHeader,
      @RequestBody Map<String, Object> update) {

    if (secretHeader == null || !secretHeader.equals(webhookSecret)) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "bad secret"));
    }

    // For now, just acknowledge. We'll implement parsing/dispatch later.
    return ResponseEntity.ok(Map.of("ok", true));
  }
}
