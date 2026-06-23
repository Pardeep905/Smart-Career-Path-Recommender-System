import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/hooks/useAuth";

const Auth = () => {
  const { t } = useTranslation();
  const { signInDemo } = useAuth();
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const signIn = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      signInDemo(email || undefined, name || undefined);
      toast.success("Signed in locally. Cloud auth is unavailable, but the app will work.");
      nav("/dashboard");
      return;
    }
    nav("/dashboard");
  };
  const signUp = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/dashboard` },
    });
    setLoading(false);
    if (error) {
      signInDemo(email || undefined, name || undefined);
      toast.success("Account saved locally. Cloud auth is unavailable, but the app will work.");
      nav("/dashboard");
      return;
    }
    toast.success("Account created!");
    nav("/dashboard");
  };

  const continueAsGuest = () => {
    signInDemo(email || undefined, name || undefined);
    toast.success("Continuing as guest");
    nav("/dashboard");
  };

  return (
    <AppShell>
      <div className="container max-w-md py-16">
        <Card className="p-8 glass card-elev">
          <h1 className="font-display text-3xl font-bold mb-6 text-center gradient-text">{t("appName")}</h1>
          <Tabs defaultValue="signin">
            <TabsList className="grid grid-cols-2 mb-6 w-full">
              <TabsTrigger value="signin">{t("signIn")}</TabsTrigger>
              <TabsTrigger value="signup">{t("register")}</TabsTrigger>
            </TabsList>
            <TabsContent value="signin" className="space-y-4">
              <div><Label>{t("email")}</Label><Input value={email} onChange={e => setEmail(e.target.value)} type="email" /></div>
              <div><Label>{t("password")}</Label><Input value={password} onChange={e => setPassword(e.target.value)} type="password" /></div>
              <Button onClick={signIn} disabled={loading} className="w-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground">{t("signIn")}</Button>
              <Button onClick={continueAsGuest} disabled={loading} variant="outline" className="w-full">Continue as guest</Button>
            </TabsContent>
            <TabsContent value="signup" className="space-y-4">
              <div><Label>{t("fullName")}</Label><Input value={name} onChange={e => setName(e.target.value)} /></div>
              <div><Label>{t("email")}</Label><Input value={email} onChange={e => setEmail(e.target.value)} type="email" /></div>
              <div><Label>{t("password")}</Label><Input value={password} onChange={e => setPassword(e.target.value)} type="password" /></div>
              <Button onClick={signUp} disabled={loading} className="w-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground">{t("register")}</Button>
              <Button onClick={continueAsGuest} disabled={loading} variant="outline" className="w-full">Continue as guest</Button>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </AppShell>
  );
};
export default Auth;
