#!/usr/bin/env node
/**
 * Call Exa's hosted MCP server over HTTP(S) (SSE response).
 *
 * Usage:
 *   node scripts/exa_mcp_call.mjs <toolName> <jsonArgs>
 *   node scripts/exa_mcp_call.mjs web_search_exa '{"query":"OpenClaw","numResults":5}'
 *
 * Options:
 *   --raw   Print the full MCP JSON result object
 *   --json  Same as --raw (explicit)
 *   --url   Override MCP endpoint (default: https://mcp.exa.ai/mcp)
 */

const DEFAULT_URL = 'https://mcp.exa.ai/mcp';

function die(msg, code = 1) {
  console.error(msg);
  process.exit(code);
}

function parseArgs(argv) {
  const opts = { url: DEFAULT_URL, raw: false };
  const positionals = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--raw' || a === '--json') opts.raw = true;
    else if (a === '--url') {
      const v = argv[++i];
      if (!v) die('Missing value for --url');
      opts.url = v;
    } else positionals.push(a);
  }
  if (positionals.length < 1) {
    die('Usage: node scripts/exa_mcp_call.mjs <toolName> <jsonArgs> [--raw]');
  }
  const toolName = positionals[0];
  const jsonArgs = positionals[1] ?? '{}';
  let toolArgs;
  try {
    toolArgs = JSON.parse(jsonArgs);
  } catch (e) {
    die(`Invalid JSON args: ${e.message}`);
  }
  return { opts, toolName, toolArgs };
}

function decodeSseText(text) {
  // Minimal SSE parser: collect each `data:` line as a JSON payload.
  const payloads = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.startsWith('data:')) continue;
    const data = line.slice('data:'.length).trim();
    if (!data) continue;
    payloads.push(data);
  }
  return payloads;
}

async function main() {
  const { opts, toolName, toolArgs } = parseArgs(process.argv.slice(2));

  const body = {
    jsonrpc: '2.0',
    id: Date.now(),
    method: 'tools/call',
    params: { name: toolName, arguments: toolArgs },
  };

  const res = await fetch(opts.url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      // Exa MCP requires accepting both.
      accept: 'application/json, text/event-stream',
    },
    body: JSON.stringify(body),
  });

  const text = await res.text();
  if (!res.ok) {
    die(`HTTP ${res.status}: ${text.slice(0, 1000)}`);
  }

  const dataLines = decodeSseText(text);
  if (!dataLines.length) {
    die(`No SSE data payloads received. First 1000 chars:\n${text.slice(0, 1000)}`);
  }

  // Parse all payloads, keep the last one that looks like a complete message.
  let last;
  for (const p of dataLines) {
    try {
      last = JSON.parse(p);
    } catch {
      // ignore
    }
  }

  if (!last) {
    die(`Failed to parse MCP SSE payload as JSON. First payload:\n${dataLines[0].slice(0, 1000)}`);
  }

  if (last.error) {
    die(`MCP error: ${JSON.stringify(last.error, null, 2)}`);
  }

  const result = last.result;
  if (opts.raw) {
    process.stdout.write(JSON.stringify(result, null, 2));
    return;
  }

  // Typical Exa MCP result: { content: [{type:'text', text:'...'}, ...] }
  if (result?.content && Array.isArray(result.content)) {
    const texts = result.content
      .filter((c) => c && c.type === 'text' && typeof c.text === 'string')
      .map((c) => c.text);
    process.stdout.write(texts.join('\n\n'));
    return;
  }

  process.stdout.write(JSON.stringify(result, null, 2));
}

main().catch((e) => die(e?.stack || String(e)));
