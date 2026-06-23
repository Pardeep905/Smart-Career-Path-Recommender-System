import { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { LanguageSelect } from "./LanguageSelect";
import { useTranslation } from "react-i18next";
import { Sparkles, LogOut } from "lucide-react";

export const AppShell = ({ children }: { children: ReactNode }) => {
  const { user, signOut } = useAuth();
  const { t } = useTranslation();
  const nav = useNavigate();
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 glass border-b border-border/50">
        <div className="container flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-secondary grid place-items-center glow shrink-0">
              <Sparkles className="w-5 h-5 text-background" />
            </div>
            <span className="font-display text-base sm:text-xl font-bold gradient-text truncate max-w-[200px] sm:max-w-none">{t("appName")}</span>
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSelect />
            {user ? (
              <Button variant="ghost" size="sm" onClick={async () => { await signOut(); nav("/"); }}>
                <LogOut className="w-4 h-4 mr-1" />{t("signOut")}
              </Button>
            ) : (
              <Button asChild size="sm" variant="default"><Link to="/auth">{t("signIn")}</Link></Button>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-border/50 py-4 mt-8">
        <div className="container text-center text-sm text-muted-foreground">
          Developed by <span className="font-medium text-foreground">Opinder</span>, <span className="font-medium text-foreground">Pardeep</span> and <span className="font-medium text-foreground">Manisha</span>
        </div>
      </footer>
    </div>
  );
};
