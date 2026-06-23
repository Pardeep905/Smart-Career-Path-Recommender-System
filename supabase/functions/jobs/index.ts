import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") || "developer";
    const r = await fetch(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(q)}&limit=30`);
    const data = await r.json();
    const jobs = (data.jobs || []).map((j: any) => ({
      id: j.id, title: j.title, company: j.company_name, location: j.candidate_required_location,
      url: j.url, category: j.category, type: j.job_type, salary: j.salary,
      logo: j.company_logo, posted: j.publication_date,
    }));
    return new Response(JSON.stringify({ jobs }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "error", jobs: [] }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
