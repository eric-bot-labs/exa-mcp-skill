# travelbot-spring-sample

Minimal Spring Boot project stub for the Travel Planning Telegram Bot MVP.

## Run

Requirements: Java 21+

```bash
mvn spring-boot:run
```

Health check:

- http://localhost:8080/health

Telegram webhook placeholder:

- POST http://localhost:8080/telegram/webhook
- Requires header: `X-Telegram-Bot-Api-Secret-Token: <TELEGRAM_WEBHOOK_SECRET>`

## Notes

- Do **not** commit real secrets. Use env vars:
  - `TELEGRAM_BOT_TOKEN`
  - `TELEGRAM_WEBHOOK_SECRET`
