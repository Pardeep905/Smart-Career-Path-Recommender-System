import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { analyzeCareer } from "@/lib/careerApi";

type Q = { q: string; options: string[]; correct?: number; trait?: string };

export const TestRunner = ({ title, questions, testType }: { title: string; questions: Q[]; testType: "aptitude" | "personality" }) => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const pick = (idx: number) => {
    const next = [...answers, idx];
    setAnswers(next);
    if (i + 1 < questions.length) setI(i + 1);
    else submit(next);
  };

  const submit = async (final: number[]) => {
    setBusy(true);
    try {
      const data = await analyzeCareer("test", {
        testType,
        answers: questions.map((q, k) => ({
          q: q.q,
          picked: q.options[final[k]],
          trait: q.trait,
          correct: q.correct !== undefined ? q.options[q.correct] : undefined,
        })),
      }, i18n.language);
      setResult(data);
      if (user) {
        await supabase.from("test_results").insert({
          user_id: user.id,
          test_type: testType,
          score: data.score ?? null,
          details: { answers: final },
          ai_analysis: data.summary || "",
        }).then(() => {}, () => {});
      }
    } catch (e: any) {
      toast.error(e.message || "Analysis failed");
    } finally {
      setBusy(false);
    }
  };

  if (result) {
    return (
      <Card className="p-8 glass card-elev">
        <h2 className="font-display text-3xl font-bold mb-2 gradient-text">{t("tests.result")}</h2>
        {result.score !== undefined && (
          <div className="mb-6">
            <div className="flex justify-between mb-2"><span>Score</span><span className="font-bold">{result.score}/100</span></div>
            <Progress value={result.score} />
          </div>
        )}
        {result.profile && <p className="text-lg mb-4"><strong>Profile:</strong> {result.profile}</p>}
        {result.traits && (
          <div className="space-y-2 mb-6">
            {Object.entries(result.traits).map(([k, v]: any) => (
              <div key={k}>
                <div className="flex justify-between text-sm"><span className="capitalize">{k}</span><span>{v}</span></div>
                <Progress value={Number(v)} />
              </div>
            ))}
          </div>
        )}
        {result.career_fits && (
          <div className="mb-6">
            <h3 className="font-display text-xl font-semibold mb-3">Best-fit careers</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {result.career_fits.map((c: any, k: number) => (
                <div key={k} className="p-3 rounded-lg bg-muted">
                  <div className="font-semibold">{c.title}</div>
                  <div className="text-sm text-muted-foreground">{c.reason}</div>
                </div>
              ))}
            </div>
          </div>
        )}
        {result.summary && (
          <div className="prose prose-invert max-w-none">
            <ReactMarkdown>{result.summary}</ReactMarkdown>
          </div>
        )}
      </Card>
    );
  }

  const q = questions[i];
  return (
    <Card className="p-8 glass card-elev">
      <div className="flex justify-between text-sm text-muted-foreground mb-4">
        <span>{title}</span><span>{i + 1} / {questions.length}</span>
      </div>
      <Progress value={((i + 1) / questions.length) * 100} className="mb-6" />
      <h2 className="font-display text-2xl font-semibold mb-6">{q.q}</h2>
      <div className="grid gap-3">
        {q.options.map((opt, k) => (
          <Button
            key={k}
            variant="outline"
            className="justify-start text-left h-auto py-4 glass hover:border-primary"
            onClick={() => pick(k)}
            disabled={busy}
          >
            {opt}
          </Button>
        ))}
      </div>
      {busy && <p className="text-center mt-4 text-muted-foreground">Analyzing with AI…</p>}
    </Card>
  );
};

const aptitudeQs: Q[] = [
  { q: "If a train travels 60 km in 1.5 hours, what's its speed?", options: ["30 km/h", "40 km/h", "45 km/h", "90 km/h"], correct: 1, trait: "numerical" },
  { q: "Find the next number: 2, 6, 12, 20, ?", options: ["28", "30", "32", "36"], correct: 1, trait: "logical" },
  { q: "Which word does NOT belong: Apple, Mango, Carrot, Banana?", options: ["Apple", "Mango", "Carrot", "Banana"], correct: 2, trait: "verbal" },
  { q: "A code BIRD = CJSE. What is CAT?", options: ["DBU", "DCU", "EAU", "DBT"], correct: 0, trait: "logical" },
  { q: "Which shape comes next in: ▲ ▲▲ ▲▲▲ ?", options: ["▲▲", "▲▲▲▲", "▲▲▲", "■"], correct: 1, trait: "spatial" },
  { q: "20% of 250 is?", options: ["25", "40", "50", "60"], correct: 2, trait: "numerical" },
  { q: "Choose the synonym of 'Diligent':", options: ["Lazy", "Hardworking", "Quick", "Smart"], correct: 1, trait: "verbal" },
  { q: "If A=1, B=2… what is the sum of C+A+T?", options: ["24", "30", "27", "21"], correct: 0, trait: "numerical" },
];

// Fixed: added "Strongly Disagree" so the Likert scale is complete (5-point)
const personalityQs: Q[] = [
  { q: "I enjoy meeting new people at events.", options: ["Strongly agree", "Agree", "Neutral", "Disagree", "Strongly disagree"], trait: "extraversion" },
  { q: "I prefer detailed plans over going with the flow.", options: ["Strongly agree", "Agree", "Neutral", "Disagree", "Strongly disagree"], trait: "conscientiousness" },
  { q: "I love trying new ideas and creative work.", options: ["Strongly agree", "Agree", "Neutral", "Disagree", "Strongly disagree"], trait: "openness" },
  { q: "I get stressed easily under pressure.", options: ["Strongly agree", "Agree", "Neutral", "Disagree", "Strongly disagree"], trait: "neuroticism" },
  { q: "I care deeply about helping others.", options: ["Strongly agree", "Agree", "Neutral", "Disagree", "Strongly disagree"], trait: "agreeableness" },
  { q: "I enjoy solving complex problems alone.", options: ["Strongly agree", "Agree", "Neutral", "Disagree", "Strongly disagree"], trait: "openness" },
  { q: "I deliver on my commitments on time.", options: ["Strongly agree", "Agree", "Neutral", "Disagree", "Strongly disagree"], trait: "conscientiousness" },
  { q: "I bounce back quickly from setbacks.", options: ["Strongly agree", "Agree", "Neutral", "Disagree", "Strongly disagree"], trait: "neuroticism" },
];

const Aptitude = () => {
  const { user, loading } = useAuth();
  const { t } = useTranslation();
  if (loading) return <AppShell><div className="container py-20">…</div></AppShell>;
  if (!user) return <Navigate to="/auth" replace />;
  return (
    <AppShell>
      <div className="container max-w-2xl py-12">
        <TestRunner title={t("features.aptitude")} questions={aptitudeQs} testType="aptitude" />
      </div>
    </AppShell>
  );
};

export default Aptitude;
export { personalityQs, aptitudeQs };
