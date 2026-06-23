import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { AppShell } from "@/components/AppShell";
import { useTranslation } from "react-i18next";
import { TestRunner, personalityQs } from "./Aptitude";

const Personality = () => {
  const { user, loading } = useAuth();
  const { t } = useTranslation();
  if (loading) return <AppShell><div className="container py-20">…</div></AppShell>;
  if (!user) return <Navigate to="/auth" replace />;
  return <AppShell><div className="container max-w-2xl py-12"><TestRunner title={t("features.personality")} questions={personalityQs} testType="personality" /></div></AppShell>;
};
export default Personality;
