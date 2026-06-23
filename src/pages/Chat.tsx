import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { Mic, MicOff, Send, Volume2, VolumeX, Sparkles, Square } from "lucide-react";
import { chatCareer } from "@/lib/careerApi";

type Msg = { role: "user" | "assistant"; content: string };

const langMap: Record<string, string> = { en: "en-US", hi: "hi-IN" };

const ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

const Chat = () => {
  const { t, i18n } = useTranslation();
  const { user, loading } = useAuth();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakOn, setSpeakOn] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const recogRef = useRef<any>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  // Load history
  useEffect(() => {
    if (!user) return;
    supabase
      .from("chat_messages")
      .select("role,content")
      .eq("user_id", user.id)
      .order("created_at")
      .limit(50)
      .then(({ data }) => {
        if (data) setMessages(data.filter(m => m.role !== "system") as Msg[]);
      });
  }, [user]);

  const stopSpeaking = useCallback(() => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback((text: string) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[#*_`>]/g, ""));
    u.lang = langMap[i18n.language] || "en-US";
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  }, [i18n.language]);

  // Stop speech when toggled off
  useEffect(() => {
    if (!speakOn) stopSpeaking();
  }, [speakOn, stopSpeaking]);

  // Stop speech on unmount
  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  const startVoice = () => {
    const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return toast.error("Voice not supported in this browser");
    const r = new SR();
    r.lang = langMap[i18n.language] || "en-US";
    r.interimResults = false;
    r.onresult = (e: any) => { setInput(e.results[0][0].transcript); setListening(false); };
    r.onerror = () => setListening(false);
    r.onend = () => setListening(false);
    r.start();
    recogRef.current = r;
    setListening(true);
  };

  const stopVoice = () => { recogRef.current?.stop?.(); setListening(false); };

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setBusy(true);

    if (user) {
      supabase.from("chat_messages").insert({
        user_id: user.id, role: "user", content: text, language: i18n.language,
      });
    }

    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;
      const resp = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Supabase Edge Functions require both headers
          "apikey": ANON_KEY,
          "Authorization": `Bearer ${ANON_KEY}`,
        },
        body: JSON.stringify({ messages: next, language: i18n.language }),
      });

      if (resp.status === 429) throw new Error("Too many requests, using offline career helper");
      if (resp.status === 402) throw new Error("AI credits exhausted, using offline career helper");
      if (!resp.ok || !resp.body) throw new Error("Chat function unavailable");

      const reader = resp.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      let acc = "";

      setMessages(m => [...m, { role: "assistant", content: "" }]);

      outer: while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });

        let nl: number;
        while ((nl = buf.indexOf("\n")) !== -1) {
          let line = buf.slice(0, nl);
          buf = buf.slice(nl + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const j = line.slice(6).trim();
          if (j === "[DONE]") break outer;
          if (!j) continue;
          try {
            const parsed = JSON.parse(j);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              acc += delta;
              setMessages(m => m.map((x, i) => i === m.length - 1 ? { ...x, content: acc } : x));
            }
          } catch {
            // Malformed chunk — skip gracefully rather than re-prepending (prevents infinite loop)
          }
        }
      }

      if (user && acc) {
        supabase.from("chat_messages").insert({
          user_id: user.id, role: "assistant", content: acc, language: i18n.language,
        });
      }
      if (speakOn) speak(acc);
    } catch {
      const acc = await chatCareer(next, i18n.language);
      setMessages(m => {
        const hasEmptyAssistant = m[m.length - 1]?.role === "assistant" && !m[m.length - 1]?.content;
        const base = hasEmptyAssistant ? m : [...m, { role: "assistant" as const, content: "" }];
        return base.map((x, i) => i === base.length - 1 ? { ...x, content: acc } : x);
      });
      if (user && acc) {
        supabase.from("chat_messages").insert({
          user_id: user.id, role: "assistant", content: acc, language: i18n.language,
        }).then(() => {}, () => {});
      }
      if (speakOn) speak(acc);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <AppShell><div className="container py-20 text-center">…</div></AppShell>;
  if (!user) return <Navigate to="/auth" replace />;

  return (
    <AppShell>
      <div className="container max-w-3xl py-8 flex flex-col h-[calc(100vh-4rem)]">
        <div className="flex items-center justify-between mb-4">
          <h1 className="font-display text-3xl font-bold flex items-center gap-2">
            <Sparkles className="text-primary" />{t("chat.title")}
          </h1>
          <div className="flex items-center gap-1">
            {speaking && (
              <Button variant="destructive" size="icon" onClick={stopSpeaking} title="Stop voice">
                <Square className="w-4 h-4" />
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={() => setSpeakOn(s => !s)} title={speakOn ? "Mute voice" : "Unmute voice"}>
              {speakOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        <Card className="glass flex-1 overflow-y-auto p-4 space-y-4 mb-4">
          {messages.length === 0 && (
            <p className="text-muted-foreground text-center py-12">{t("chat.placeholder")}</p>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${m.role === "user" ? "bg-gradient-to-br from-primary to-primary-glow text-primary-foreground" : "bg-muted"}`}>
                <div className="prose prose-sm prose-invert max-w-none">
                  <ReactMarkdown>{m.content || (busy && i === messages.length - 1 ? "…" : "")}</ReactMarkdown>
                </div>
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </Card>

        <div className="flex gap-2">
          <Button
            variant={listening ? "destructive" : "outline"}
            size="icon"
            onClick={listening ? stopVoice : startVoice}
            className={listening ? "pulse-glow" : ""}
          >
            {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </Button>
          <Input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && send()}
            placeholder={t("chat.placeholder")}
            disabled={busy}
          />
          <Button
            onClick={send}
            disabled={busy || !input.trim()}
            className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </AppShell>
  );
};

export default Chat;
