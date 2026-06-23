import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Compass, GraduationCap, BookOpen, Briefcase, Sparkles } from "lucide-react";
import { analyzeCareer } from "@/lib/careerApi";

const Recommend = () => {
  const { t, i18n } = useTranslation();
  const { user, loading } = useAuth();
  const [education, setEducation] = useState("12th pass");
  const [interests, setInterests] = useState("technology, design");
  const [skills, setSkills] = useState("");
  const [goal, setGoal] = useState("");
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState<any>(null);

  const generate = async () => {
    setBusy(true);
    setData(null);
    try {
      const j = await analyzeCareer("recommend", { education, interests, skills, goal }, i18n.language);
      setData(j);
    } catch (e: any) {
      toast.error(e.message || "Failed to generate recommendations");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <AppShell><div className="container py-20">…</div></AppShell>;
  if (!user) return <Navigate to="/auth" replace />;

  return (
    <AppShell>
      <div className="container max-w-4xl py-12 space-y-6">
        <h1 className="font-display text-4xl font-bold flex items-center gap-2">
          <Compass className="text-primary" />{t("reco.title")}
        </h1>
        <Card className="p-6 glass card-elev space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Education level</Label>
              <Input value={education} onChange={e => setEducation(e.target.value)} />
            </div>
            <div>
              <Label>Interests</Label>
              <Input value={interests} onChange={e => setInterests(e.target.value)} />
            </div>
            <div>
              <Label>Skills</Label>
              <Input value={skills} onChange={e => setSkills(e.target.value)} placeholder="e.g. python, communication" />
            </div>
            <div>
              <Label>{t("reco.goal")}</Label>
              <Input value={goal} onChange={e => setGoal(e.target.value)} placeholder="e.g. high-paying tech job" />
            </div>
          </div>
          <Button
            onClick={generate}
            disabled={busy}
            className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            {busy ? "Generating…" : t("reco.generate")}
          </Button>
        </Card>

        {data?.careers?.length > 0 && (
          <Card className="p-6 glass card-elev">
            <h2 className="font-display text-2xl font-semibold mb-4 flex items-center gap-2">
              <Briefcase className="text-primary" />Careers
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {data.careers.map((c: any, i: number) => (
                <div key={i} className="p-4 rounded-xl bg-muted space-y-2">
                  <div className="flex justify-between">
                    <span className="font-semibold">{c.title}</span>
                    <Badge>{c.match}% match</Badge>
                  </div>
                  <Progress value={c.match} />
                  <p className="text-sm text-muted-foreground">{c.why}</p>
                  <div className="flex flex-wrap gap-1">
                    {(c.skills || []).map((s: string, k: number) => (
                      <Badge key={k} variant="outline" className="text-xs">{s}</Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {data?.courses?.length > 0 && (
          <Card className="p-6 glass card-elev">
            <h2 className="font-display text-2xl font-semibold mb-4 flex items-center gap-2">
              <BookOpen className="text-secondary" />Courses
            </h2>
            <div className="grid md:grid-cols-2 gap-3">
              {data.courses.map((c: any, i: number) => (
                <a
                  key={i}
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-4 rounded-xl bg-muted hover:bg-muted/70 transition-colors"
                >
                  <div className="font-semibold">{c.title}</div>
                  <div className="text-sm text-muted-foreground">{c.provider} · {c.level}</div>
                </a>
              ))}
            </div>
          </Card>
        )}

        {data?.colleges?.length > 0 && (
          <Card className="p-6 glass card-elev">
            <h2 className="font-display text-2xl font-semibold mb-4 flex items-center gap-2">
              <GraduationCap className="text-accent" />Colleges
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {data.colleges.map((c: any, i: number) => (
                <div key={i} className="p-4 rounded-xl bg-muted">
                  <div className="font-semibold">{c.name}</div>
                  <div className="text-sm text-muted-foreground">{c.location}</div>
                  <div className="flex flex-wrap gap-1 my-2">
                    {(c.programs || []).map((p: string, k: number) => (
                      <Badge key={k} variant="outline" className="text-xs">{p}</Badge>
                    ))}
                  </div>
                  <p className="text-sm">{c.why}</p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
};

export default Recommend;
