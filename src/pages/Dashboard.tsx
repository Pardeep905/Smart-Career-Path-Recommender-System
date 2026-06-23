import { Link, Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { useTranslation } from "react-i18next";
import { MessageSquare, Brain, Heart, FileText, Compass, Briefcase } from "lucide-react";

const Dashboard = () => {
  const { user, loading } = useAuth();
  const { t } = useTranslation();
  if (loading) return <AppShell><div className="container py-20 text-center text-muted-foreground">Loading…</div></AppShell>;
  if (!user) return <Navigate to="/auth" replace />;
  const items = [
    { icon: MessageSquare, key: "chat", to: "/chat" },
    { icon: Brain, key: "aptitude", to: "/aptitude" },
    { icon: Heart, key: "personality", to: "/personality" },
    { icon: FileText, key: "resume", to: "/resume" },
    { icon: Compass, key: "recommend", to: "/recommend" },
    { icon: Briefcase, key: "jobs", to: "/jobs" },
  ] as const;
  return (
    <AppShell>
      <section className="container py-12">
        <h1 className="font-display text-4xl font-bold mb-2">{t("dashboard")}</h1>
        <p className="text-muted-foreground mb-10">{user.email}</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map(({ icon: Icon, key, to }) => (
            <Link key={key} to={to}>
              <Card className="p-6 glass card-elev hover:border-primary/60 hover:scale-[1.02] transition-all group h-full">
                <Icon className="w-8 h-8 mb-4 text-primary group-hover:text-primary-glow" />
                <h3 className="font-display text-xl font-semibold">{t(`features.${key}`)}</h3>
                <p className="text-sm text-muted-foreground mt-1">{t(`features.${key}Desc`)}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </AppShell>
  );
};
export default Dashboard;
