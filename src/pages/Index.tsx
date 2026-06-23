import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useTranslation } from "react-i18next";
import { MessageSquare, Brain, Heart, FileText, Compass, Briefcase, Mic, Globe2, Sparkles } from "lucide-react";

const Index = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const features = [
    { icon: MessageSquare, key: "chat", to: "/chat" },
    { icon: Brain, key: "aptitude", to: "/aptitude" },
    { icon: Heart, key: "personality", to: "/personality" },
    { icon: FileText, key: "resume", to: "/resume" },
    { icon: Compass, key: "recommend", to: "/recommend" },
    { icon: Briefcase, key: "jobs", to: "/jobs" },
  ] as const;
  return (
    <AppShell>
      <section className="container pt-16 pb-24 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass mb-8 text-sm">
          <Sparkles className="w-4 h-4 text-primary" />
          <span>NLP · Voice · Deep Learning · 2 Languages</span>
        </div>
        <h1 className="font-display text-5xl md:text-7xl font-bold mb-6 leading-tight">
          <span className="gradient-text">{t("appName")}</span>
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">{t("tagline")}</p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Button asChild size="lg" className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground font-semibold pulse-glow">
            <Link to={user ? "/dashboard" : "/auth"}>{t("getStarted")}</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="glass">
            <Link to="/chat"><Mic className="w-4 h-4 mr-2" />Try voice chat</Link>
          </Button>
        </div>

        <div className="mt-20 grid sm:grid-cols-2 lg:grid-cols-3 gap-5 text-left">
          {features.map(({ icon: Icon, key, to }) => (
            <Link key={key} to={user ? to : "/auth"}>
              <Card className="p-6 glass card-elev hover:scale-[1.02] hover:border-primary/50 transition-all group h-full">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 grid place-items-center mb-4 group-hover:from-primary group-hover:to-secondary transition-colors">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-display text-xl font-semibold mb-1">{t(`features.${key}`)}</h3>
                <p className="text-sm text-muted-foreground">{t(`features.${key}Desc`)}</p>
              </Card>
            </Link>
          ))}
        </div>

        <div className="mt-16 flex items-center justify-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2"><Globe2 className="w-4 h-4" />Multilingual</div>
          <div className="flex items-center gap-2"><Brain className="w-4 h-4" />Powered by Gemini</div>
          <div className="flex items-center gap-2"><Mic className="w-4 h-4" />Voice in & out</div>
        </div>
      </section>
    </AppShell>
  );
};

export default Index;
