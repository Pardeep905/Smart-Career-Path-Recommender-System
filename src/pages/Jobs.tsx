import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Briefcase, MapPin, ExternalLink, Search } from "lucide-react";
import { searchJobs } from "@/lib/careerApi";

const Jobs = () => {
  const { t } = useTranslation();
  const { user, loading } = useAuth();
  const [q, setQ] = useState("developer");
  const [busy, setBusy] = useState(false);
  const [jobs, setJobs] = useState<any[]>([]);

  const fetchJobs = async (query: string) => {
    setBusy(true);
    try {
      setJobs(await searchJobs(query));
    } catch (e: any) {
      toast.error(e.message || "Failed to load jobs");
      setJobs([]);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { fetchJobs("developer"); }, []);

  if (loading) return <AppShell><div className="container py-20">…</div></AppShell>;
  if (!user) return <Navigate to="/auth" replace />;

  return (
    <AppShell>
      <div className="container max-w-5xl py-12">
        <h1 className="font-display text-4xl font-bold mb-6 flex items-center gap-2">
          <Briefcase className="text-primary" />{t("jobs.title")}
        </h1>
        <div className="flex gap-2 mb-6">
          <Input
            value={q}
            onChange={e => setQ(e.target.value)}
            onKeyDown={e => e.key === "Enter" && fetchJobs(q)}
            placeholder={t("jobs.search")}
          />
          <Button
            onClick={() => fetchJobs(q)}
            disabled={busy}
            className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground"
          >
            <Search className="w-4 h-4 mr-2" />Search
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {busy && Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="p-6 h-40 animate-pulse glass" />
          ))}
          {!busy && jobs.length === 0 && (
            <p className="text-muted-foreground col-span-2">No jobs found. Try a different search term.</p>
          )}
          {!busy && jobs.map(j => (
            <Card key={j.id} className="p-5 glass card-elev hover:border-primary/50 transition-colors">
              <div className="flex gap-3 mb-3">
                {j.logo
                  ? <img src={j.logo} alt="" className="w-12 h-12 rounded-lg bg-white/10 object-contain" />
                  : <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-secondary shrink-0" />
                }
                <div className="min-w-0 flex-1">
                  <h3 className="font-display font-semibold truncate">{j.title}</h3>
                  <p className="text-sm text-muted-foreground truncate">{j.company}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground mb-3">
                {j.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{j.location}</span>}
                {j.type && <Badge variant="outline">{j.type}</Badge>}
                {j.category && <Badge variant="outline">{j.category}</Badge>}
              </div>
              <Button asChild size="sm" variant="outline" className="w-full">
                <a href={j.url} target="_blank" rel="noreferrer">
                  <ExternalLink className="w-3 h-3 mr-1" />{t("jobs.apply")}
                </a>
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
};

export default Jobs;
