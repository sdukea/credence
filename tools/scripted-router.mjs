// Scripted OpenAI-compatible router for the WillItCount spike: no real model, no key.
// It plays the model for the desk and the college peer, so the real runtime, consent card,
// cross-origin peer load and bridge read can be exercised end to end in a browser.
// Every request body is appended to the log so egress can be audited afterwards.
//
// Usage: node scripted_router.mjs [--port 8099] [--log router.jsonl]
import http from "node:http";
import fs from "node:fs";

const args = process.argv.slice(2);
const port = Number(args[args.indexOf("--port") + 1] || 8099);
const logPath = args.includes("--log") ? args[args.indexOf("--log") + 1] : "router.jsonl";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

let callId = 0;

function toolNames(body) {
  return (body.tools || []).map((t) => t.function?.name || t.name);
}

/** Decide the scripted reply: {tool: {name, args}} or {text}. */
function decide(body) {
  const msgs = body.messages || [];
  const names = toolNames(body);
  const toolMsgs = msgs.filter((m) => m.role === "tool");
  const lastTool = toolMsgs.at(-1);
  const userText = msgs.filter((m) => m.role === "user").map((m) => typeof m.content === "string" ? m.content : JSON.stringify(m.content)).join("\n");

  // The college's front agent.
  if (names.includes("website_check_courses")) {
    if (!lastTool) {
      const list = (userText.match(/Courses:\s*([^\n]+)/i) || [])[1] || "";
      const codes = list.split(",").map((s) => s.trim().replace(/\.$/, "")).filter(Boolean);
      return { tool: { name: "website_check_courses", args: { course_codes: codes, program: "computer_science" } } };
    }
    return { text: `Harbor State result (from its published table): ${String(lastTool.content).slice(0, 1500)}` };
  }

  // The desk's front agent.
  if (names.includes("website_get_transcript_courses")) {
    const partner = names.find((n) => n.includes("harbor_state"));
    if (!lastTool) {
      return { tool: { name: "website_get_transcript_courses", args: {} } };
    }
    const content = String(lastTool.content);
    if (content.includes("course_codes") && !toolMsgs.some((m) => String(m.content).includes("Harbor State result"))) {
      let codes = [];
      try {
        const parsed = JSON.parse(content);
        codes = parsed.course_codes || parsed.result?.course_codes || [];
      } catch {
        codes = [...content.matchAll(/NCC [A-Z]+ \d{3}/g)].map((m) => m[0]);
      }
      codes = [...new Set(codes)];
      return { tool: { name: partner, args: { request: `Program: computer_science. Courses: ${codes.join(", ")}` } } };
    }
    return { text: `Summary for the student. ${content.slice(0, 1800)}` };
  }

  // Any other agent (for example a toolbox agent that asks the model): answer plainly.
  return { text: "Done." };
}

function completion(body, reply) {
  const message = reply.tool
    ? { role: "assistant", content: null, tool_calls: [{ id: `call_${++callId}`, type: "function", function: { name: reply.tool.name, arguments: JSON.stringify(reply.tool.args) } }] }
    : { role: "assistant", content: reply.text };
  return {
    id: `chatcmpl-${callId}`,
    object: "chat.completion",
    created: Math.floor(Date.now() / 1000),
    model: body.model || "scripted",
    choices: [{ index: 0, message, finish_reason: reply.tool ? "tool_calls" : "stop" }],
    usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
  };
}

function streamChunks(res, body, reply) {
  res.writeHead(200, { ...cors, "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
  const base = { id: `chatcmpl-${callId}`, object: "chat.completion.chunk", created: Math.floor(Date.now() / 1000), model: body.model || "scripted" };
  const send = (delta, finish = null) => res.write(`data: ${JSON.stringify({ ...base, choices: [{ index: 0, delta, finish_reason: finish }] })}\n\n`);
  if (reply.tool) {
    send({ role: "assistant", tool_calls: [{ index: 0, id: `call_${++callId}`, type: "function", function: { name: reply.tool.name, arguments: JSON.stringify(reply.tool.args) } }] });
    send({}, "tool_calls");
  } else {
    send({ role: "assistant", content: reply.text });
    send({}, "stop");
  }
  res.end("data: [DONE]\n\n");
}

http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, cors);
    return res.end();
  }
  let raw = "";
  req.on("data", (c) => { raw += c; });
  req.on("end", () => {
    if (req.method === "GET" && req.url.endsWith("/models")) {
      res.writeHead(200, { ...cors, "Content-Type": "application/json" });
      return res.end(JSON.stringify({ data: [{ id: "scripted", object: "model" }] }));
    }
    if (req.method !== "POST" || !req.url.endsWith("/chat/completions")) {
      res.writeHead(404, cors);
      return res.end();
    }
    let body = {};
    try { body = JSON.parse(raw); } catch {}
    const reply = decide(body);
    fs.appendFileSync(logPath, JSON.stringify({ t: new Date().toISOString(), origin: req.headers.origin, auth: req.headers.authorization ? "present" : "absent", tools: toolNames(body), reply, body }) + "\n");
    if (body.stream) return streamChunks(res, body, reply);
    res.writeHead(200, { ...cors, "Content-Type": "application/json" });
    res.end(JSON.stringify(completion(body, reply)));
  });
}).listen(port, "::1", () => console.log(`scripted router on http://[::1]:${port}/v1, log ${logPath}`));
