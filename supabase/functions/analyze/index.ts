import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function callGemini(prompt: string, language = "en") {
  const KEY = Deno.env.get("GEMINI_API_KEY");
  if (!KEY) throw new Error("GEMINI_API_KEY not configured");

  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash-lite:generateContent?key=${KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: `You are CareerAI's analysis engine. Respond ONLY with valid JSON and nothing else. Reply text fields in language code: ${language}.` }],
        },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 2048, responseMimeType: "application/json" },
      }),
    }
  );

  if (!r.ok) { const err = await r.text(); throw new Error(`Gemini ${r.status}: ${err}`); }
  const data = await r.json();
  const txt = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  const clean = txt.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  try { return JSON.parse(clean); } catch { return { raw: txt }; }
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { mode, payload, language } = await req.json();
    let prompt = "";
    if (mode === "resume") {
      prompt = `Analyze this resume. Return JSON {"score":0-100,"strengths":[],"weaknesses":[],"missing_skills":[],"suggested_roles":[{"title":"","why":""}],"improvement_tips":[],"summary":""}.\n\nRESUME:\n${payload.resume}`;
    } else if (mode === "test") {
      prompt = `Analyze this ${payload.testType} test. Answers: ${JSON.stringify(payload.answers)}. Return JSON {"score":0-100,"profile":"","traits":{"trait_name":0-100},"strengths":[],"growth_areas":[],"career_fits":[{"title":"","reason":""}],"summary":""}.`;
    } else if (mode === "recommend") {
      prompt = `User profile: ${JSON.stringify(payload)}. Recommend careers, free+paid courses, and Indian colleges. Return JSON {"careers":[{"title":"","match":0-100,"why":"","skills":[]}],"courses":[{"title":"","provider":"","url":"","level":""}],"colleges":[{"name":"","location":"","programs":[],"why":""}]}`;
    } else { throw new Error("Unknown mode"); }

    const json = await callGemini(prompt, language);
    return new Response(JSON.stringify(json), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});