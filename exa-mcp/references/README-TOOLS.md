# Exa MCP tools (reference)

The authoritative list (including JSON schemas) is in:
- `tools-list.sse` (raw SSE from `tools/list`)

Common tool names from the user request:
- `web_search_exa`
- `web_search_advanced_exa`
- `deep_search_exa`
- `crawling_exa`
- `get_code_context_exa`
- `company_research_exa`
- `people_search_exa`
- `deep_researcher_start`
- `deep_researcher_check`

Tip: If you need current parameters, re-fetch the tool list:

```bash
curl -sS -X POST https://mcp.exa.ai/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}' > tools-list.sse
```
