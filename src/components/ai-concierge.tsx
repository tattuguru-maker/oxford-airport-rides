"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, Send, Mic, Bot, User, Loader2, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { exampleQueries, type BookingDraft, type AIMessage } from "@/lib/ai";

type Msg = {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestions?: string[];
  typing?: boolean;
};

const GREETING: Msg = {
  id: "greet",
  role: "assistant",
  content:
    "Hi — I'm Atlas, your booking concierge. Tell me your airport, date and group size and I'll handle the rest.",
  suggestions: exampleQueries.slice(0, 3),
};

export function AIConcierge() {
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [draft, setDraft] = useState<BookingDraft>({});
  const [sending, setSending] = useState(false);
  const [recording, setRecording] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    const userMsg: Msg = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
    };
    const typingId = crypto.randomUUID();
    setMessages((m) => [
      ...m,
      userMsg,
      { id: typingId, role: "assistant", content: "", typing: true },
    ]);
    setInput("");
    setSending(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: trimmed, draft }),
      });
      const data = (await res.json()) as {
        message: string;
        draft: BookingDraft;
        suggestions: string[];
        complete: boolean;
      };
      setDraft(data.draft);
      setMessages((m) =>
        m
          .filter((x) => x.id !== typingId)
          .concat({
            id: crypto.randomUUID(),
            role: "assistant",
            content: data.message,
            suggestions: data.suggestions,
          }),
      );
      if (data.complete) {
        window.dispatchEvent(
          new CustomEvent("ai:draft", { detail: data.draft }),
        );
      }
    } catch {
      setMessages((m) =>
        m
          .filter((x) => x.id !== typingId)
          .concat({
            id: crypto.randomUUID(),
            role: "assistant",
            content: "Hmm, connection glitched. Try again in a sec.",
          }),
      );
    } finally {
      setSending(false);
    }
  }

  async function toggleVoice() {
    // We don't have OpenAI; simulate voice-to-text with a curated example.
    if (recording) {
      setRecording(false);
      return;
    }
    setRecording(true);
    setTimeout(() => {
      setRecording(false);
      const pick =
        exampleQueries[Math.floor(Math.random() * exampleQueries.length)]!;
      send(pick);
    }, 1600);
  }

  return (
    <section id="ai" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6">
        <SectionHeader
          eyebrow="AI Concierge"
          title={
            <>
              Book in{" "}
              <span className="text-gradient-accent">a single sentence.</span>
            </>
          }
          subtitle="Describe your trip in plain English (or just talk). Atlas figures out the airport, flight, timing, and pickup automatically."
        />

        <div className="mt-14 grid lg:grid-cols-[1.2fr_1fr] gap-6">
          {/* Chat window */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
            className="glass-strong rounded-3xl overflow-hidden flex flex-col h-[560px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="relative w-9 h-9 rounded-full bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
                  <Bot size={16} className="text-white" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-success ring-2 ring-background" />
                </div>
                <div>
                  <div className="text-sm font-medium">Atlas</div>
                  <div className="text-[11px] text-white/40 flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-success animate-pulse" />
                    Online · learns as you type
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 text-[10px] text-white/40 uppercase tracking-wider">
                <Lock size={10} /> end-to-end
              </div>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-5 py-6 space-y-5"
            >
              <AnimatePresence initial={false}>
                {messages.map((m) => (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className={cn(
                      "flex gap-3",
                      m.role === "user" ? "justify-end" : "justify-start",
                    )}
                  >
                    {m.role === "assistant" && (
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center shrink-0">
                        <Bot size={12} className="text-white" />
                      </div>
                    )}
                    <div
                      className={cn(
                        "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                        m.role === "user"
                          ? "bg-white text-black rounded-br-md"
                          : "glass rounded-bl-md",
                      )}
                    >
                      {m.typing ? <TypingDots /> : m.content}
                      {m.suggestions && m.suggestions.length > 0 && !m.typing && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {m.suggestions.map((s) => (
                            <button
                              key={s}
                              onClick={() => send(s)}
                              className="text-xs px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-colors"
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    {m.role === "user" && (
                      <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                        <User size={12} />
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Input */}
            <div className="px-4 py-3 border-t border-white/5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
                className="flex items-center gap-2 glass rounded-2xl px-3 py-2"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="e.g. Heathrow T5 Friday 6am for 5 people…"
                  className="flex-1 bg-transparent outline-none text-sm placeholder:text-white/30 px-2 py-2"
                />
                <button
                  type="button"
                  onClick={toggleVoice}
                  className={cn(
                    "w-9 h-9 rounded-xl flex items-center justify-center transition-all",
                    recording
                      ? "bg-danger/90 text-white pulse-ring"
                      : "bg-white/5 hover:bg-white/10 text-white/70",
                  )}
                  aria-label="Voice booking"
                >
                  <Mic size={15} />
                </button>
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="w-9 h-9 rounded-xl bg-white text-black flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white/90 transition-colors"
                  aria-label="Send"
                >
                  {sending ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Send size={15} />
                  )}
                </button>
              </form>
              <div className="mt-2 px-2 flex items-center justify-between text-[10px] text-white/30">
                <span>Press mic to speak · replies never leave the UK</span>
                <span>{draftSummary(draft)}</span>
              </div>
            </div>
          </motion.div>

          {/* Feature cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <FeatureCard
              title="Natural-language booking"
              body="Drop the form. Say 'Heathrow T5 Friday 6am, 5 of us' and we'll parse the rest."
              icon={<Sparkles size={16} />}
            />
            <FeatureCard
              title="Flight-aware pickups"
              body="Add a flight number. We track delays and shift your pickup automatically — even at 3am."
              icon={<Sparkles size={16} />}
            />
            <FeatureCard
              title="Voice in, ride out"
              body="Press the mic. Speak. Confirm. The whole booking in under 20 seconds."
              icon={<Mic size={16} />}
            />
            <FeatureCard
              title="Smart departure timing"
              body="We factor M40 traffic, security queues and terminal walk times before picking your slot."
              icon={<Bot size={16} />}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1 h-4">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-white/60"
          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{
            duration: 0.9,
            repeat: Infinity,
            delay: i * 0.15,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

function FeatureCard({
  title,
  body,
  icon,
}: {
  title: string;
  body: string;
  icon: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6 }}
      whileHover={{ y: -3 }}
      className="glass rounded-2xl p-5"
    >
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent/30 to-accent-2/30 flex items-center justify-center mb-3">
        {icon}
      </div>
      <div className="text-sm font-medium mb-1">{title}</div>
      <div className="text-xs text-white/55 leading-relaxed">{body}</div>
    </motion.div>
  );
}

function draftSummary(d: BookingDraft) {
  const parts: string[] = [];
  if (d.destination) parts.push(d.destination);
  if (d.passengers) parts.push(`${d.passengers}px`);
  if (d.whenISO)
    parts.push(
      new Date(d.whenISO).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }),
    );
  return parts.length ? `Draft: ${parts.join(" · ")}` : "No draft yet";
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7 }}
      className="max-w-3xl"
    >
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-[10px] uppercase tracking-[0.22em] text-white/70">
        <Sparkles size={10} /> {eyebrow}
      </div>
      <h2 className="mt-5 font-[family-name:var(--font-display)] text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.02] text-gradient">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-5 text-white/60 text-base md:text-lg leading-relaxed max-w-2xl">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}

// Re-export for type usage
export type { AIMessage };
