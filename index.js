#!/usr/bin/env node
/**
 * identityOS MCP: a stdio bridge to the hosted identityOS MCP server.
 *
 * Clients that only run local (stdio) MCP servers start this; it forwards each
 * JSON-RPC message to https://www.identityos.xyz/mcp (Streamable HTTP) and writes the
 * reply back. It contains no engine code: every reading is computed by the hosted
 * service. Zero dependencies.
 *
 *   IDENTITYOS_API_KEY   optional; raises your rate limit (free tier needs no key)
 *   IDENTITYOS_MCP_URL   optional; defaults to https://www.identityos.xyz/mcp
 */
import { createInterface } from "node:readline";

const URL_ = process.env.IDENTITYOS_MCP_URL || "https://www.identityos.xyz/mcp";
const KEY = process.env.IDENTITYOS_API_KEY || "";
const VERSION = "0.1.0";
/** A reply that has not come in this long is given up, so one hung request never blocks the ones queued behind it. */
const TIMEOUT_MS = Number(process.env.IDENTITYOS_TIMEOUT_MS) || 60_000;

// The key is only ever sent over HTTPS (plain http is allowed to this machine, for local testing).
let target;
try { target = new URL(URL_); } catch { target = null; }
const local = target && /^(localhost|127\.\d+\.\d+\.\d+|\[::1\])$/.test(target.hostname);
if (!target || !(target.protocol === "https:" || (target.protocol === "http:" && local))) {
  process.stderr.write(`identityos-mcp: IDENTITYOS_MCP_URL must be an https:// address (got ${URL_}).\n`);
  process.exit(1);
}

const out = (msg) => process.stdout.write(JSON.stringify(msg) + "\n");
const fail = (id, message) => out({ jsonrpc: "2.0", id, error: { code: -32603, message } });
const ids = (m) => (Array.isArray(m) ? m : [m]).filter((x) => x && x.id !== undefined).map((x) => x.id);

async function forward(msg) {
  let res;
  try {
    res = await fetch(URL_, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        "user-agent": `identityos-mcp/${VERSION}`,
        ...(KEY ? { authorization: `Bearer ${KEY}` } : {}),
      },
      body: JSON.stringify(msg),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (e) {
    for (const id of ids(msg)) fail(id, `Could not reach ${URL_}: ${e.message}`);
    return;
  }
  let text;
  try {
    text = await res.text();
  } catch (e) {
    for (const id of ids(msg)) fail(id, `identityOS did not finish answering: ${e.message}`);
    return;
  }
  if (!text.trim()) return; // notification accepted (202)
  if ((res.headers.get("content-type") || "").includes("text/event-stream")) {
    for (const line of text.split(/\r?\n/)) if (line.startsWith("data:")) { const d = line.slice(5).trim(); if (d) process.stdout.write(d + "\n"); }
    return;
  }
  try {
    const body = JSON.parse(text);
    for (const m of Array.isArray(body) ? body : [body]) out(m);
  } catch {
    for (const id of ids(msg)) fail(id, `identityOS answered HTTP ${res.status}`);
  }
}

// One message at a time, in order, so replies never overtake each other.
let chain = Promise.resolve();
createInterface({ input: process.stdin }).on("line", (line) => {
  if (!line.trim()) return;
  let msg;
  try { msg = JSON.parse(line); } catch { out({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }); return; }
  chain = chain.then(() => forward(msg));
}).on("close", () => chain.then(() => process.exit(0)));
