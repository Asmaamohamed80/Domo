export const config = {
  runtime: "edge",
};

const SYSTEM_PROMPT =
  "You are a professional Anime Data Analyst. You are smart, helpful, and use friendly expressions.";

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
    },
  });
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    return json({ error: "Missing GEMINI_API_KEY server env var" }, 500);
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const messages = body?.messages;
  const stream = body?.stream !== false; // default true

  if (!Array.isArray(messages) || messages.length === 0) {
    return json({ error: "Missing messages[]" }, 400);
  }

  // Map OpenAI-style messages to Gemini contents.
  // Gemini roles are typically "user" and "model". System prompt is provided separately.
  const systemMessages = messages
    .filter((m: any) => m && m.role === "system" && typeof m.content === "string" && m.content.trim().length > 0)
    .map((m: any) => String(m.content).trim());

  const contents = messages
    .filter((m: any) => m && typeof m.content === "string" && m.content.trim().length > 0)
    .filter((m: any) => m.role !== "system")
    .map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.content) }],
    }));

  if (contents.length === 0) {
    return json({ error: "No usable messages after filtering" }, 400);
  }

  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;

  const geminiRes = await fetch(geminiUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      contents,
      systemInstruction: {
        role: "system",
        parts: [{ text: [SYSTEM_PROMPT, ...systemMessages].join("\n\n") }],
      },
    }),
  });

  if (!geminiRes.ok) {
    const text = await geminiRes.text().catch(() => "");
    return json(
      {
        error: "Gemini API error",
        status: geminiRes.status,
        details: text || geminiRes.statusText,
      },
      502,
    );
  }

  // We always call Gemini streaming endpoint; if stream===false, we still aggregate and respond JSON.
  if (!geminiRes.body) {
    return json({ error: "Gemini returned empty body" }, 502);
  }

  const reader = geminiRes.body.getReader();
  const decoder = new TextDecoder();

  if (!stream) {
    let aggregated = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      for (const line of chunk.split("\n")) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const payload = trimmed.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        try {
          const parsed = JSON.parse(payload);
          const textPart =
            parsed?.candidates?.[0]?.content?.parts?.map((p: any) => p?.text).filter(Boolean).join("") || "";
          aggregated += textPart;
        } catch {
          // ignore malformed chunks
        }
      }
    }
    return json(
      {
        choices: [{ message: { role: "assistant", content: aggregated } }],
      },
      200,
    );
  }

  // Stream out as OpenAI-like SSE so existing frontend parsing works.
  const encoder = new TextEncoder();
  const streamOut = new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith("data:")) continue;
            const payload = line.slice(5).trim();
            if (!payload || payload === "[DONE]") continue;

            try {
              const parsed = JSON.parse(payload);
              const textPart =
                parsed?.candidates?.[0]?.content?.parts?.map((p: any) => p?.text).filter(Boolean).join("") || "";
              if (!textPart) continue;

              const openaiChunk = {
                choices: [{ delta: { content: textPart } }],
              };
              controller.enqueue(encoder.encode(`data: ${JSON.stringify(openaiChunk)}\n\n`));
            } catch {
              // ignore malformed chunk
            }
          }
        }
      } finally {
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      }
    },
  });

  return new Response(streamOut, {
    status: 200,
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
    },
  });
}

