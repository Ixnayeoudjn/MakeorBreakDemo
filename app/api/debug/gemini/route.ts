import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "placeholder-api-key" || apiKey === "your-gemini-api-key") {
    return NextResponse.json({
      status: "error",
      reason: "GEMINI_API_KEY env var is missing or still a placeholder",
      value: apiKey ?? "undefined",
    });
  }

  // ── 1. Basic ping ──────────────────────────────────────────────────────────
  let pingResult: unknown;
  try {
    const pingRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: "Reply with the single word PONG" }] }],
          generationConfig: { maxOutputTokens: 10 },
        }),
      }
    );
    pingResult = { httpStatus: pingRes.status, body: await pingRes.json() };
  } catch (err) {
    pingResult = { threw: err instanceof Error ? err.message : String(err) };
  }

  // ── 2. Full structured puzzle request (mirrors generator.ts) ──────────────
  let puzzleResult: unknown;
  try {
    const puzzleRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: "Create a short webdev puzzle about a React bug. Role: webdev, loop: 1." }] }],
          systemInstruction: { parts: [{ text: "You are a coding game designer. Generate a puzzle as structured JSON." }] },
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                id: { type: "STRING" },
                title: { type: "STRING" },
                scenario: { type: "STRING" },
                task: { type: "STRING" },
                type: { type: "STRING", enum: ["single", "multi"] },
                options: {
                  type: "ARRAY",
                  items: {
                    type: "OBJECT",
                    properties: {
                      id: { type: "STRING" },
                      label: { type: "STRING" },
                      isCorrect: { type: "BOOLEAN" },
                    },
                    required: ["id", "label", "isCorrect"],
                  },
                },
                explanation: { type: "STRING" },
              },
              required: ["id", "title", "scenario", "task", "type", "options", "explanation"],
            },
          },
        }),
      }
    );
    const raw = await puzzleRes.json();
    const text = raw.candidates?.[0]?.content?.parts?.[0]?.text;
    puzzleResult = {
      httpStatus: puzzleRes.status,
      hasText: !!text,
      parsedOk: text ? (() => { try { JSON.parse(text); return true; } catch { return false; } })() : false,
      rawSnippet: text ? text.slice(0, 200) : null,
      errorFromApi: raw.error ?? null,
    };
  } catch (err) {
    puzzleResult = { threw: err instanceof Error ? err.message : String(err) };
  }

  return NextResponse.json({
    keyPrefix: apiKey.substring(0, 12) + "...",
    ping: pingResult,
    structuredPuzzle: puzzleResult,
  });
}
