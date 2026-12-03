"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  X,
  Sparkles,
  Sprout,
  Store,
  KeyRound,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { WB_NPK_RATES } from "@/data/npkRates";

type AgentId = "sathi" | "vai";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const SATHI_PRESETS = [
  {
    en: "Can I spray urea in Birbhum today?",
    bn: "আজ বীরভূমে ইউরিয়া স্প্রে করা যাবে?",
  },
  {
    en: "Rice leaf blast organic remedy?",
    bn: "ধানের ব্লাস্ট রোগের জৈব প্রতিকার কী?",
  },
  {
    en: "NPK dose for 2 bigha potato?",
    bn: "২ বিঘা আলুর জন্য NPK ডোজ কত?",
  },
];

const VAI_PRESETS = [
  {
    en: "Today's Swarna Paddy mandi rate?",
    bn: "আজকের স্বর্ণ ধানের মান্ডি দর কত?",
  },
  {
    en: "How does Krishak Bandhu work?",
    bn: "কৃষক বন্ধু প্রকল্প কীভাবে কাজ করে?",
  },
  {
    en: "Open my season profit ledger",
    bn: "আমার মৌসুমের লাভের খাতা খোলো",
  },
];

function generateLocalReply(agent: AgentId, query: string, lang: "en" | "bn"): {
  reply: string;
  navigateTo?: string;
} {
  const q = query.toLowerCase();

  if (q.includes("weather") || q.includes("spray") || q.includes("birbhum") || q.includes("আবহাওয়া") || q.includes("স্প্রে") || q.includes("বীরভূম")) {
    return {
      reply:
        lang === "bn"
          ? "আবহাওয়া ও স্প্রে-নিরাপত্তা যাচাই করতে আমি আপনাকে ২৩-জেলা লাইভ ওয়েদার ও উইন্ডি রাডার ট্যাবে নিয়ে যাচ্ছি।"
          : "Opening Live Weather & Windy Rain Radar so you can check wind speed (< 12 km/h) and 24h rain risk before spraying.",
      navigateTo: "/workspace?tab=overview",
    };
  }

  if (
    q.includes("npk") ||
    q.includes("urea") ||
    q.includes("ssp") ||
    q.includes("mop") ||
    q.includes("bigha") ||
    q.includes("fertilizer") ||
    q.includes("সার") ||
    q.includes("বিঘা")
  ) {
    const bighaMatch = q.match(/(\d+(?:\.\d+)?)/);
    const bigha = bighaMatch ? Math.max(0.5, Math.min(30, Number(bighaMatch[1]))) : 1;

    const cropKey =
      q.includes("potato") || q.includes("আলু")
        ? "potato"
        : q.includes("mustard") || q.includes("সরিষা")
          ? "mustard"
          : q.includes("wheat") || q.includes("গম")
            ? "wheat"
            : q.includes("jute") || q.includes("পাট")
              ? "jute"
              : "paddy";

    const rate = WB_NPK_RATES.find((r) => r.id === cropKey) || WB_NPK_RATES[0];
    const seedKg = (rate.seedKgPerBigha * bigha).toFixed(1);
    const ureaKg = (rate.ureaKgPerBigha * bigha).toFixed(1);
    const sspKg = (rate.sspKgPerBigha * bigha).toFixed(1);
    const mopKg = (rate.mopKgPerBigha * bigha).toFixed(1);

    return {
      reply:
        lang === "bn"
          ? `${bigha} বিঘা ${rate.bnName}-এর জন্য: বীজ ${seedKg} kg, ইউরিয়া ${ureaKg} kg, SSP ${sspKg} kg এবং MOP ${mopKg} kg প্রয়োজন। বিঘা NPK প্ল্যানার খুলছি।`
          : `For ${bigha} Bigha ${rate.name}: Seed ${seedKg} kg | Urea ${ureaKg} kg | SSP ${sspKg} kg | MOP ${mopKg} kg. Opening Precision Seed & NPK Calculator.`,
      navigateTo: "/workspace?tab=npk",
    };
  }

  if (q.includes("blast") || q.includes("leaf") || q.includes("blight") || q.includes("রোগ") || q.includes("ব্লাস্ট") || q.includes("পাতা")) {
    return {
      reply:
        lang === "bn"
          ? "ধানের ব্লাস্টের জন্য প্রথম লক্ষণেই প্রতি লিটার জলে ৫ গ্রাম সিউডোমোনাস ফ্লুরোসেন্স বা ০.৬ গ্রাম ট্রাইসাইক্লাজোল স্প্রে করুন। ফসল ডাক্তার খুলছি।"
          : "For Rice Leaf Blast, spray Pseudomonas fluorescens (5 g/L) organically or Tricyclazole 75% WP (0.6 g/L). Opening Live Camera Crop Doctor.",
      navigateTo: "/workspace?tab=doctor",
    };
  }

  if (q.includes("mandi") || q.includes("rate") || q.includes("paddy") || q.includes("মান্ডি") || q.includes("দর") || q.includes("ধান")) {
    return {
      reply:
        lang === "bn"
          ? "মেমারি মান্ডিতে আজ স্বর্ণ ধানের দর ₹২,৩৪০/কুইন্টাল এবং তারকেশ্বরে জ্যোতি আলু ₹১,৬৮০/কুইন্টাল। সরাসরি মান্ডি ট্যাব খুলছি।"
          : "Today's Memari Mandi Swarna Paddy is ₹2,340/Qtl (+2.4%) and Tarakeswar Jyoti Potato is ₹1,680/Qtl. Opening Direct Mandi.",
      navigateTo: "/workspace?tab=mandi",
    };
  }

  if (q.includes("profit") || q.includes("ledger") || q.includes("খাতা") || q.includes("লাভ")) {
    return {
      reply:
        lang === "bn"
          ? "আপনার মৌসুমের আয়, খরচ এবং নিট লাভ দেখতে প্রফিট লেজার খুলছি।"
          : "Opening your Season Profit Ledger to track harvest income, input costs, and net margin.",
      navigateTo: "/workspace?tab=ledger",
    };
  }

  if (q.includes("krishak") || q.includes("কৃষক")) {
    return {
      reply:
        lang === "bn"
          ? "কৃষক বন্ধু প্রকল্পে ১ একর বা তার বেশি জমির জন্য বছরে ₹১০,০০০ (দুই কিস্তিতে) এবং ছোট চাষিদের জন্য ন্যূনতম ₹৪,০০০ সরাসরি ব্যাংক অ্যাকাউন্টে দেওয়া হয়।"
          : "Under West Bengal's Krishak Bandhu scheme, farmers receive ₹4,000–₹10,000/year in two seasonal installments (Kharif & Rabi) directly via DBT.",
    };
  }

  if (agent === "sathi") {
    return {
      reply:
        lang === "bn"
          ? "আমি অ্যাগ্রো সাথী। ২৩ জেলার আবহাওয়া, বিঘা অনুযায়ী সার এবং ফসলের রোগ সম্পর্কে জিজ্ঞাসা করুন।"
          : "I'm Agro Sathi. Ask me about 23-district spray safety, Bigha NPK doses, or crop leaf diseases.",
    };
  }

  return {
    reply:
      lang === "bn"
        ? "আমি অ্যাগ্রো ভাই। মান্ডি দর, সরাসরি FPO বিক্রয়, লাভের খাতা এবং কৃষক বন্ধু প্রকল্প নিয়ে জিজ্ঞাসা করুন।"
        : "I'm Agro Vai. Ask me about live West Bengal mandi prices, zero-commission FPO lots, or Krishak Bandhu.",
  };
}

export function DualAiDock() {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const [openAgent, setOpenAgent] = useState<AgentId | null>(null);
  const [histories, setHistories] = useState<Record<AgentId, ChatMessage[]>>({
    sathi: [
      {
        id: "sathi-init",
        role: "assistant",
        text: "Namaskar! I am Agro Sathi — your field advisor for WB weather, Bigha NPK, and crop disease.",
      },
    ],
    vai: [
      {
        id: "vai-init",
        role: "assistant",
        text: "Namaskar! I am Agro Vai — your mandi & finance partner for live rates, FPO lots, and Krishak Bandhu.",
      },
    ],
  });
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [geminiKey, setGeminiKey] = useState("");
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const msgCounterRef = useRef(0);

  const nextId = (prefix: string) => {
    msgCounterRef.current += 1;
    return `${prefix}-${msgCounterRef.current}`;
  };

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const k = window.localStorage.getItem("agronova_gemini_key");
        if (k) setGeminiKey(k);
      } catch {
        // ignore
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [histories, openAgent]);

  const speakText = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === "bn" ? "bn-IN" : "en-IN";
    utter.rate = 0.98;
    window.speechSynthesis.speak(utter);
  };

  const handleSend = async (customText?: string) => {
    if (!openAgent) return;
    const text = (customText ?? input).trim();
    if (!text) return;
    if (!customText) setInput("");

    const userMsg: ChatMessage = {
      id: nextId("u"),
      role: "user",
      text,
    };
    setHistories((prev) => ({
      ...prev,
      [openAgent]: [...prev[openAgent], userMsg],
    }));

    setSending(true);
    let replyText = "";
    let navTarget: string | undefined;

    if (geminiKey.trim()) {
      try {
        const systemPrompt =
          openAgent === "sathi"
            ? "You are Agro Sathi, an empathetic West Bengal agricultural field scientist. Keep answers under 3 short sentences. Respond in " +
              (lang === "bn" ? "Bengali." : "English.")
            : "You are Agro Vai, a West Bengal mandi & rural finance advisor. Keep answers under 3 short sentences. Respond in " +
              (lang === "bn" ? "Bengali." : "English.");

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
            geminiKey.trim()
          )}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [{ text: `${systemPrompt}\n\nFarmer question: ${text}` }],
                },
              ],
            }),
          }
        );
        const json = await res.json();
        const candidate = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (candidate) {
          replyText = candidate;
        }
      } catch {
        // fallback to local deterministic advisor
      }
    }

    if (!replyText) {
      const local = generateLocalReply(openAgent, text, lang);
      replyText = local.reply;
      navTarget = local.navigateTo;
    }

    const botMsg: ChatMessage = {
      id: nextId("a"),
      role: "assistant",
      text: replyText,
    };
    setHistories((prev) => ({
      ...prev,
      [openAgent]: [...prev[openAgent], botMsg],
    }));
    setSending(false);

    if (navTarget) {
      router.push(navTarget);
    }
  };

  const handleVoiceInput = () => {
    if (typeof window === "undefined") return;
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike })
        .webkitSpeechRecognition;

    if (!SpeechRec) {
      setInput(
        lang === "bn"
          ? "আজ বীরভূমে ইউরিয়া স্প্রে করা যাবে?"
          : "Can I spray urea in Birbhum today?"
      );
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = lang === "bn" ? "bn-IN" : "en-IN";
    recognition.interimResults = false;
    setListening(true);
    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      setListening(false);
      if (transcript) {
        handleSend(transcript);
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const isSathi = openAgent === "sathi";
  const presets = isSathi ? SATHI_PRESETS : VAI_PRESETS;

  return (
    <>
      {/* Floating Bottom-Right Dual Pills */}
      <div className="fixed bottom-24 right-3 z-40 flex flex-col sm:flex-row items-end gap-2 md:bottom-5 md:right-6">
        <button
          type="button"
          onClick={() => setOpenAgent(openAgent === "sathi" ? null : "sathi")}
          className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/95 px-4 py-2.5 text-xs font-semibold text-[#0369A1] shadow-lg backdrop-blur-md hover:bg-sky-50 transition-colors cursor-pointer"
        >
          <Sprout className="h-4 w-4" />
          <span>Agro Sathi AI</span>
        </button>
        <button
          type="button"
          onClick={() => setOpenAgent(openAgent === "vai" ? null : "vai")}
          className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/95 px-4 py-2.5 text-xs font-semibold text-[#B45309] shadow-lg backdrop-blur-md hover:bg-amber-50 transition-colors cursor-pointer"
        >
          <Store className="h-4 w-4" />
          <span>Agro Vai AI</span>
        </button>
      </div>

      {/* Light-Mode Voice & Chat Drawer */}
      {openAgent && (
        <div
          role="dialog"
          aria-label={isSathi ? "Agro Sathi AI Assistant" : "Agro Vai AI Assistant"}
          className="fixed bottom-36 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col rounded-3xl border border-zinc-200 bg-white shadow-2xl md:bottom-20 md:right-6 overflow-hidden"
        >
          {/* Drawer Header */}
          <div
            className={`flex items-center justify-between px-4 py-3.5 text-white ${
              isSathi ? "bg-[#0369A1]" : "bg-[#B45309]"
            }`}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              <div>
                <h3 className="text-sm font-bold">
                  {isSathi ? "Agro Sathi AI" : "Agro Vai AI"}
                </h3>
                <p className="text-[10px] text-white/85">
                  {isSathi
                    ? t("Crops · Weather · Doctor", "ফসল · আবহাওয়া · ডাক্তার")
                    : t("Mandi · FPO · Krishak Bandhu", "মান্ডি · FPO · কৃষক বন্ধু")}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowKeyInput((v) => !v)}
                title={t("Optional Gemini API Key", "ঐচ্ছিক Gemini API Key")}
                className="rounded-full p-1.5 hover:bg-white/15 cursor-pointer"
              >
                <KeyRound className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpenAgent(null)}
                aria-label="Close AI drawer"
                className="rounded-full p-1.5 hover:bg-white/15 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {showKeyInput && (
            <div className="border-b border-zinc-100 bg-zinc-50 px-4 py-2.5">
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => {
                  setGeminiKey(e.target.value);
                  try {
                    window.localStorage.setItem("agronova_gemini_key", e.target.value);
                  } catch {
                    // ignore
                  }
                }}
                placeholder="Optional Gemini 2.5 Flash API Key"
                className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#047857] focus:outline-none"
              />
            </div>
          )}

          {/* Chat History */}
          <div
            ref={scrollRef}
            className="flex max-h-64 min-h-[200px] flex-col gap-2.5 overflow-y-auto p-4 bg-[#F7F9F8]"
          >
            {histories[openAgent].map((m) => (
              <div
                key={m.id}
                className={`flex flex-col max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  m.role === "user"
                    ? "self-end bg-[#111814] text-white"
                    : "self-start border border-zinc-200 bg-white text-[#111814]"
                }`}
              >
                <span>{m.text}</span>
                {m.role === "assistant" && (
                  <button
                    type="button"
                    onClick={() => speakText(m.text)}
                    className="mt-1.5 inline-flex items-center gap-1 self-start text-[10px] font-medium text-zinc-500 hover:text-[#047857] cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>{t("Listen", "শুনুন")}</span>
                  </button>
                )}
              </div>
            ))}
            {sending && (
              <div className="self-start rounded-2xl border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-400">
                ...
              </div>
            )}
          </div>

          {/* Quick Preset Chips */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-zinc-100 bg-white px-3 py-2">
            {presets.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(lang === "bn" ? p.bn : p.en)}
                className="shrink-0 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-emerald-50 hover:text-[#047857] cursor-pointer"
              >
                {lang === "bn" ? p.bn : p.en}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-zinc-200 bg-white p-3"
          >
            <button
              type="button"
              onClick={handleVoiceInput}
              aria-label="Voice input"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                listening
                  ? "border-red-300 bg-red-50 text-red-600 animate-pulse"
                  : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100"
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("Ask in English or বাংলা...", "বাংলা বা ইংরেজিতে জিজ্ঞাসা করুন...")}
              className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs text-[#111814] focus:border-[#047857] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white cursor-pointer ${
                isSathi ? "bg-[#0369A1]" : "bg-[#B45309]"
              }`}
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
}
