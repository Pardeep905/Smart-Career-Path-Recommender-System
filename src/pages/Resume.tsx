import { useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Upload, FileText, Sparkles } from "lucide-react";
import { analyzeCareer } from "@/lib/careerApi";

const Resume = () => {
  const { t, i18n } = useTranslation();
  const { user, loading } = useAuth();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      setText(await f.text());
    } catch {
      toast.error("Could not read file");
    }
    // Reset the input so the same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const analyze = async () => {
    if (!text.trim()) return toast.error("Paste a resume first");
    setBusy(true);
    setResult(null);
    try {
      const data = await analyzeCareer("resume", { resume: text }, i18n.language);
      setResult(data);
      if (user) {
        await supabase.from("resume_analyses").insert({ user_id: user.id, resume_text: text, analysis: data }).then(() => {}, () => {});
      }
    } catch (e: any) {
      toast.error(e.message || "Failed");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <AppShell><div className="container py-20">…</div></AppShell>;
  if (!user) return <Navigate to="/auth" replace />;

  return (
    <AppShell>
      <div className="container max-w-3xl py-12 space-y-6">
        <h1 className="font-display text-4xl font-bold flex items-center gap-2">
          <FileText className="text-primary" />{t("resume.title")}
        </h1>
        <Card className="p-6 glass card-elev space-y-4">
          <Textarea
            placeholder={t("resume.paste")}
            value={text}
            onChange={e => setText(e.target.value)}
            className="min-h-[200px]"
          />
          <div className="flex gap-2 flex-wrap">
            <Button asChild variant="outline">
              <label>
                <Upload className="w-4 h-4 mr-2" />
                {t("resume.upload")}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md"
                  onChange={onFile}
                  className="hidden"
                />
              </label>
            </Button>
            <Button
              onClick={analyze}
              disabled={busy}
              className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {busy ? "Analyzing…" : t("resume.analyze")}
            </Button>
          </div>
        </Card>

        {result && (
          <Card className="p-6 glass card-elev space-y-5">
            {result.score !== undefined && (
              <div>
                <div className="flex justify-between mb-2">
                  <span>Resume Score</span>
                  <span className="font-bold gradient-text text-2xl">{result.score}/100</span>
                </div>
                <Progress value={result.score} />
              </div>
            )}
            {result.summary && <p className="text-muted-foreground">{result.summary}</p>}
            {result.strengths?.length > 0 && (
              <div>
                <h3 className="font-display text-lg font-semibold mb-2 text-primary">Strengths</h3>
                <ul className="list-disc list-inside space-y-1">
                  {result.strengths.map((s: string, i: number) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            )}
            {result.weaknesses?.length > 0 && (
              <div>
                <h3 className="font-display text-lg font-semibold mb-2 text-accent">Weaknesses</h3>
                <ul className="list-disc list-inside space-y-1">
                  {result.weaknesses.map((s: string, i: number) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            )}
            {result.missing_skills?.length > 0 && (
              <div>
                <h3 className="font-display text-lg font-semibold mb-2">Missing Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {result.missing_skills.map((s: string, i: number) => <Badge key={i} variant="outline">{s}</Badge>)}
                </div>
              </div>
            )}
            {result.suggested_roles?.length > 0 && (
              <div>
                <h3 className="font-display text-lg font-semibold mb-2">Suggested Roles</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {result.suggested_roles.map((r: any, i: number) => (
                    <div key={i} className="p-3 rounded-lg bg-muted">
                      <div className="font-semibold">{r.title}</div>
                      <div className="text-sm text-muted-foreground">{r.why}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {result.improvement_tips?.length > 0 && (
              <div>
                <h3 className="font-display text-lg font-semibold mb-2">How to improve</h3>
                <ol className="list-decimal list-inside space-y-1">
                  {result.improvement_tips.map((s: string, i: number) => <li key={i}>{s}</li>)}
                </ol>
              </div>
            )}
          </Card>
        )}
      </div>
    </AppShell>
  );
};

export default Resume;
