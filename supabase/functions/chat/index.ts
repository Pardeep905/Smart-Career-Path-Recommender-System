import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM = `You are CareerAI, a warm, expert career counselor. You help students, 12th-pass/fail learners, job seekers and professionals.
- Always answer in the user's language.
- Give concrete, step-by-step advice with India-relevant examples when helpful.
- For "no skills / 12th fail" users, recommend free skills (typing, English, MS Office, basic coding, design) and entry-level paths.
- Mention salary ranges, courses (free + paid), and timelines.
- Keep responses clear, structured, and motivating.`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { messages, language } = await req.json();
    const KEY = Deno.env.get("GEMINI_API_KEY");
    if (!KEY) throw new Error("GEMINI_API_KEY not configured");

    const sys = `${SYSTEM}\nReply in language code: ${language || "en"}.`;

    const geminiContents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash-lite:streamGenerateContent?alt=sse&key=${KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: sys }] },
          contents: geminiContents,
          generationConfig: { maxOutputTokens: 1024 },
        }),
      }
    );

    if (!r.ok) {
      const err = await r.text();
      return new Response(JSON.stringify({ error: `Gemini error: ${err}` }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const enc = new TextEncoder();
    const dec = new TextDecoder();

    (async () => {
      const reader = r.body!.getReader();
      let buf = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let nl: number;
          while ((nl = buf.indexOf("\n")) !== -1) {
            const line = buf.slice(0, nl).replace(/\r$/, "");
            buf = buf.slice(nl + 1);
            if (!line.startsWith("data: ")) continue;
            const raw = line.slice(6).trim();
            if (!raw) continue;
            try {
              const evt = JSON.parse(raw);
              const text = evt.candidates?.[0]?.content?.parts?.[0]?.text;
              if (text) {
                const chunk = JSON.stringify({ choices: [{ delta: { content: text }, finish_reason: null }] });
                await writer.write(enc.encode(`data: ${chunk}\n\n`));
              }
              if (evt.candidates?.[0]?.finishReason === "STOP") {
                await writer.write(enc.encode("data: [DONE]\n\n"));
              }
            } catch { /* skip */ }
          }
        }
        await writer.write(enc.encode("data: [DONE]\n\n"));
      } finally { await writer.close(); }
    })();

    return new Response(readable, { headers: { ...corsHeaders, "Content-Type": "text/event-stream" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});