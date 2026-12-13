"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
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
import { AppLanguage, useLanguage } from "@/context/LanguageContext";
import { WB_NPK_RATES } from "@/data/npkRates";
import { CROP_SCHEDULES } from "@/data/cropSchedules";
import { DEFAULT_DISTRICT_ID, getSavedDistrictId } from "@/lib/activeDistrict";
import {
  runDeterministicCropAdvisor,
  type CropProfileInput,
} from "@/lib/cropAdvisorEngine";

type AgentId = "sathi" | "vai";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const SATHI_PRESETS = [
  {
    en: "My Crop Schedule",
    hi: "मेरी फसल अनुसूची",
    bn: "আমার ফসলের সময়সূচি",
  },
  {
    en: "3 Bigha Potato NPK",
    hi: "3 बीघा आलू NPK",
    bn: "৩ বিঘা আলু NPK",
  },
  {
    en: "Blight Remedy",
    hi: "आलू झुलसा इलाज",
    bn: "ধসা রোগ প্রতিকার",
  },
  {
    en: "Weather & Spray",
    hi: "आज का मौसम",
    bn: "আজকের আবহাওয়া",
  },
];

const VAI_PRESETS = [
  {
    en: "Today Mandi Rates",
    hi: "आज का मंडी भाव",
    bn: "আজকের মান্ডি দর",
  },
  {
    en: "Krishak Bandhu",
    hi: "कृषक बंधु योजना",
    bn: "কৃষক বন্ধু প্রকল্প",
  },
  {
    en: "Profit & Spend",
    hi: "कुल मुनाफा",
    bn: "মোট লাভ ও খরচ",
  },
];

function buildSavedCropAdvisorReply(lang: AppLanguage): string {
  let profile: CropProfileInput = {
    cropId: "paddy",
    bigha: 3,
    sowingDate: new Date(Date.now() - 24 * 86400000).toISOString().slice(0, 10),
    districtId: getSavedDistrictId() || DEFAULT_DISTRICT_ID,
    irrigationType: "canal",
    soilStatus: "balanced",
    weatherScenario: "live",
  };
  let hasSaved = false;

  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem("agronova_crop_profile_v1");
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CropProfileInput>;
        if (parsed.cropId && CROP_SCHEDULES[parsed.cropId]) {
          profile = { ...profile, ...parsed };
          hasSaved = true;
        }
      }
    } catch {
      // use default profile
    }
  }

  const out = runDeterministicCropAdvisor(profile);
  const cropName = CROP_SCHEDULES[profile.cropId].cropName[lang];
  const stageName = out.currentStage.stageName[lang];
  const d = out.currentStage.doseForBigha;
  const doseStr = `Urea ${d.ureaKg.toFixed(1)} kg · SSP ${d.sspKg.toFixed(1)} kg · MOP ${d.mopKg.toFixed(1)} kg`;
  const headline = out.headlineI18n[lang];
  const parsedRecDate = new Date(`${out.recommendedDate}T00:00:00`);
  const formattedRecDate = Number.isNaN(parsedRecDate.getTime())
    ? out.recommendedDate
    : new Intl.DateTimeFormat("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
      }).format(parsedRecDate);

  if (lang === "hi") {
    return `${hasSaved ? "आपकी सहेजी गई फसल" : "डिफ़ॉल्ट फसल"} (${cropName}, ${profile.bigha} बीघा, दिन ${out.cropAgeDays} · ${stageName}): ${headline}। खुराक: ${doseStr}। अनुशंसित तारीख: ${formattedRecDate}।`;
  }
  if (lang === "bn") {
    return `${hasSaved ? "আপনার সংরক্ষিত ফসল" : "ডিফল্ট ফসল"} (${cropName}, ${profile.bigha} বিঘা, দিন ${out.cropAgeDays} · ${stageName}): ${headline}। মাত্রা: ${doseStr}। নির্ধারিত তারিখ: ${formattedRecDate}।`;
  }
  return `${hasSaved ? "Saved Crop Plan" : "Sample Crop Plan"} (${cropName}, ${profile.bigha} Bigha, Day ${out.cropAgeDays} · ${stageName}): ${headline}. Dose: ${doseStr}. Recommended Date: ${formattedRecDate}.`;
}

function generateLocalReply(
  agent: AgentId,
  query: string,
  lang: AppLanguage
): {
  reply: string;
  navigateTo?: string;
  resolvedAgent: AgentId;
} {
  const q = query.toLowerCase();

  if (
    q.includes("kya khad") ||
    q.includes("kab urea") ||
    q.includes("next fertilizer") ||
    q.includes("my crop plan") ||
    q.includes("my crop schedule") ||
    q.includes("मेरी फसल") ||
    q.includes("আমার ফসল")
  ) {
    return {
      resolvedAgent: "sathi",
      reply: buildSavedCropAdvisorReply(lang),
      navigateTo: "/workspace?tab=npk",
    };
  }

  if (
    q.includes("weather") ||
    q.includes("spray") ||
    q.includes("rain") ||
    q.includes("birbhum") ||
    q.includes("मौसम") ||
    q.includes("बारिश") ||
    q.includes("আবহাওয়া") ||
    q.includes("স্প্রে")
  ) {
    return {
      resolvedAgent: "sathi",
      reply:
        lang === "hi"
          ? "छिड़काव से पहले हवा की गति (< 12 km/h) और बारिश की जांच के लिए मैं लाइव मौसम और रडार टैब खोल रहा हूँ।"
          : lang === "bn"
            ? "আবহাওয়া ও স্প্রে-নিরাপত্তা যাচাই করতে আমি ২৩-জেলা লাইভ ওয়েদার ও রাডার ট্যাব খুলছি।"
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
    q.includes("खाद") ||
    q.includes("यूरिया") ||
    q.includes("बीघा") ||
    q.includes("সার") ||
    q.includes("বিঘা")
  ) {
    const bighaMatch = q.match(/(\d+(?:\.\d+)?)/);
    const bigha = bighaMatch
      ? Math.max(0.5, Math.min(30, Number(bighaMatch[1])))
      : 1;

    const cropKey =
      q.includes("potato") || q.includes("आलू") || q.includes("আলু")
        ? "potato"
        : q.includes("mustard") || q.includes("सरसों") || q.includes("সরিষা")
          ? "mustard"
          : q.includes("wheat") || q.includes("गेहूँ") || q.includes("গম")
            ? "wheat"
            : q.includes("jute") || q.includes("जूट") || q.includes("পাট")
              ? "jute"
              : "paddy";

    const rate = WB_NPK_RATES.find((r) => r.id === cropKey) || WB_NPK_RATES[0];
    const seedKg = (rate.seedKgPerBigha * bigha).toFixed(1);
    const ureaKg = (rate.ureaKgPerBigha * bigha).toFixed(1);
    const sspKg = (rate.sspKgPerBigha * bigha).toFixed(1);
    const mopKg = (rate.mopKgPerBigha * bigha).toFixed(1);

    return {
      resolvedAgent: "sathi",
      reply:
        lang === "hi"
          ? `${bigha} बीघा ${rate.hiName} के लिए: बीज ${seedKg} kg | यूरिया ${ureaKg} kg | SSP ${sspKg} kg | MOP ${mopKg} kg। बीज और खाद कैलकुलेटर खोल रहा हूँ।`
          : lang === "bn"
            ? `${bigha} বিঘা ${rate.bnName}-এর জন্য: বীজ ${seedKg} kg | ইউরিয়া ${ureaKg} kg | SSP ${sspKg} kg | MOP ${mopKg} kg। ক্যালকুলেটর খুলছি।`
            : `For ${bigha} Bigha ${rate.name}: Seed ${seedKg} kg | Urea ${ureaKg} kg | SSP ${sspKg} kg | MOP ${mopKg} kg. Opening Precision Seed & NPK Calculator.`,
      navigateTo: "/workspace?tab=npk",
    };
  }

  if (
    q.includes("blast") ||
    q.includes("blight") ||
    q.includes("leaf") ||
    q.includes("disease") ||
    q.includes("रोग") ||
    q.includes("ब्लास्ट") ||
    q.includes("झुलसा") ||
    q.includes("রোগ") ||
    q.includes("ব্লাস্ট")
  ) {
    return {
      resolvedAgent: "sathi",
      reply:
        lang === "hi"
          ? "आलू झुलसा या धान ब्लास्ट के लिए मैन्कोजेब 75% WP (2.5 g/L) या ट्राइसाइक्लाजोल (0.6 g/L) का छिड़काव करें। फसल डॉक्टर खोल रहा हूँ।"
          : lang === "bn"
            ? "ধানের ব্লাস্ট বা আলুর ধসা রোগের জন্য ট্রাইসাইক্লাজোল (০.৬ গ্রাম/লি) বা ম্যানকোজেব (২.৫ গ্রাম/লি) স্প্রে করুন। ফসল ডাক্তার খুলছি।"
            : "For Rice Blast use Tricyclazole 75% WP (0.6 g/L); for Potato Late Blight use Mancozeb 75% WP (2.5 g/L). Opening Crop Health Doctor.",
      navigateTo: "/workspace?tab=doctor",
    };
  }

  if (
    q.includes("mandi") ||
    q.includes("rate") ||
    q.includes("price") ||
    q.includes("मंडी") ||
    q.includes("भाव") ||
    q.includes("दाम") ||
    q.includes("মান্ডি") ||
    q.includes("দর")
  ) {
    return {
      resolvedAgent: "vai",
      reply:
        lang === "hi"
          ? "आज मेमारी मंडी में स्वर्ण धान ₹2,340/क्विंटल और तारकेश्वर में ज्योति आलू ₹1,680/क्विंटल है। लाइव मंडी टैब खोल रहा हूँ।"
          : lang === "bn"
            ? "মেমারি মান্ডিতে আজ স্বর্ণ ধানের দর ₹২,৩৪০/কুইন্টাল এবং তারকেশ্বরে জ্যোতি আলু ₹১,৬৮০/কুইন্টাল। মান্ডি ট্যাব খুলছি।"
            : "Today's Memari Mandi Swarna Paddy is ₹2,340/Qtl (+2.4%) and Tarakeswar Jyoti Potato is ₹1,680/Qtl. Opening Direct Mandi.",
      navigateTo: "/workspace?tab=mandi",
    };
  }

  if (
    q.includes("profit") ||
    q.includes("ledger") ||
    q.includes("spend") ||
    q.includes("लाभ") ||
    q.includes("मुनाफा") ||
    q.includes("খাতা") ||
    q.includes("লাভ")
  ) {
    return {
      resolvedAgent: "vai",
      reply:
        lang === "hi"
          ? "आपकी कुल कमाई, खर्च और शुद्ध मुनाफा देखने के लिए प्रॉफिट एंड स्पेंड ट्रैकर खोल रहा हूँ।"
          : lang === "bn"
            ? "আপনার মৌসুমের আয়, খরচ এবং নিট লাভ দেখতে প্রফিট লেজার খুলছি।"
            : "Opening your Profit & Spend Tracker to view total harvest income, input spend, and net margin.",
      navigateTo: "/workspace?tab=ledger",
    };
  }

  if (
    q.includes("krishak") ||
    q.includes("kisan") ||
    q.includes("scheme") ||
    q.includes("योजना") ||
    q.includes("किसान") ||
    q.includes("কৃষক")
  ) {
    return {
      resolvedAgent: "vai",
      reply:
        lang === "hi"
          ? "कृषक बंधु योजना में 1 एकड़ या अधिक भूमि पर ₹10,000/वर्ष (दो किश्तों में) और पीएम-किसान में ₹6,000/वर्ष सीधे बैंक खाते में मिलते हैं।"
          : lang === "bn"
            ? "কৃষক বন্ধু প্রকল্পে ১ একর বা তার বেশি জমির জন্য বছরে ₹১০,০০০ (দুই কিস্তিতে) সরাসরি ব্যাংক অ্যাকাউন্টে দেওয়া হয়।"
            : "Under Krishak Bandhu farmers receive ₹4,000–₹10,000/year in two installments, alongside ₹6,000/year under PM-KISAN via DBT.",
    };
  }

  if (agent === "sathi") {
    return {
      resolvedAgent: "sathi",
      reply:
        lang === "hi"
          ? "नमस्ते! मैं एग्रो साथी हूँ। 23 जिलों के मौसम, बीघा के हिसाब से खाद (NPK) या फसल रोग के बारे में पूछें।"
          : lang === "bn"
            ? "আমি অ্যাগ্রো সাথী। ২৩ জেলার আবহাওয়া, বিঘা অনুযায়ী সার এবং ফসলের রোগ সম্পর্কে জিজ্ঞাসা করুন।"
            : "I'm Agro Sathi. Ask me about 23-district spray safety, Bigha NPK doses, or crop leaf diseases.",
    };
  }

  return {
    resolvedAgent: "vai",
    reply:
      lang === "hi"
        ? "नमस्ते! मैं एग्रो भाई हूँ। मंडी भाव, सीधी FPO बिक्री, कुल मुनाफा और किसान योजनाओं के बारे में पूछें।"
        : lang === "bn"
          ? "আমি অ্যাগ্রো ভাই। মান্ডি দর, সরাসরি FPO বিক্রয়, লাভের খাতা এবং কৃষক বন্ধু প্রকল্প নিয়ে জিজ্ঞাসা করুন।"
          : "I'm Agro Vai. Ask me about live West Bengal mandi prices, zero-commission FPO lots, or Krishak Bandhu.",
  };
}

function DualAiRouteWatcher({
  expectedNavRef,
  onExternalNav,
}: {
  expectedNavRef: React.MutableRefObject<string | null>;
  onExternalNav: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;
  const prevRouteRef = useRef(routeKey);

  useEffect(() => {
    if (prevRouteRef.current === routeKey) return;
    prevRouteRef.current = routeKey;

    const expected = expectedNavRef.current;
    if (expected) {
      expectedNavRef.current = null;
      const expectedPath = expected.split("?")[0];
      const expectedTab = new URLSearchParams(expected.split("?")[1] || "").get("tab");
      const currentTab = searchParams.get("tab");
      if (pathname === expectedPath && (!expectedTab || currentTab === expectedTab)) {
        return;
      }
    }
    onExternalNav();
  }, [routeKey, pathname, searchParams, expectedNavRef, onExternalNav]);

  return null;
}

export function DualAiDock() {
  const router = useRouter();
  const { lang, setLang, tr } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const expectedNavRef = useRef<string | null>(null);
  const [activeAgent, setActiveAgent] = useState<AgentId>("sathi");
  const [histories, setHistories] = useState<Record<AgentId, ChatMessage[]>>({
    sathi: [
      {
        id: "sathi-init",
        role: "assistant",
        text: "Namaskar! I am Agro Sathi — your field advisor for weather, Bigha NPK, and crop disease (EN / हिन्दी / বাংলা).",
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
  const handleSendRef = useRef<(customText?: string, overrideAgent?: AgentId) => Promise<void>>(
    async () => {}
  );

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
    const onOpenAi = (e: Event) => {
      const custom = e as CustomEvent<{ agent?: AgentId; prompt?: string }>;
      const requestedAgent = custom.detail?.agent;
      if (requestedAgent) {
        setActiveAgent(requestedAgent);
      }
      setIsOpen(true);
      if (custom.detail?.prompt) {
        const promptText = custom.detail.prompt;
        window.setTimeout(() => {
          void handleSendRef.current(promptText, requestedAgent);
        }, 0);
      }
    };

    window.addEventListener("agronova:open-ai", onOpenAi);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("agronova:open-ai", onOpenAi);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [histories, isOpen, activeAgent]);

  const speechLang =
    lang === "hi" ? "hi-IN" : lang === "bn" ? "bn-IN" : "en-IN";

  const speakText = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = speechLang;
    utter.rate = 0.98;
    window.speechSynthesis.speak(utter);
  };

  const handleSend = async (customText?: string, overrideAgent?: AgentId) => {
    const text = (customText ?? input).trim();
    if (!text) return;
    if (!customText) setInput("");

    let targetAgent = overrideAgent ?? activeAgent;
    const localPreview = generateLocalReply(targetAgent, text, lang);
    if (localPreview.resolvedAgent !== targetAgent) {
      targetAgent = localPreview.resolvedAgent;
      setActiveAgent(targetAgent);
    }

    const userMsg: ChatMessage = {
      id: nextId("u"),
      role: "user",
      text,
    };
    setHistories((prev) => ({
      ...prev,
      [targetAgent]: [...prev[targetAgent], userMsg],
    }));

    setSending(true);
    let replyText = "";
    let navTarget: string | undefined;

    if (geminiKey.trim()) {
      try {
        const targetLanguage =
          lang === "hi" ? "Hindi" : lang === "bn" ? "Bengali" : "English";
        const systemPrompt =
          targetAgent === "sathi"
            ? `You are Agro Sathi, an empathetic Indian agricultural field scientist. Keep answers under 3 short sentences. Language: ${targetLanguage}.`
            : `You are Agro Vai, an Indian mandi & rural finance advisor. Keep answers under 3 short sentences. Language: ${targetLanguage}.`;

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
      replyText = localPreview.reply;
      navTarget = localPreview.navigateTo;
    }

    const botMsg: ChatMessage = {
      id: nextId("a"),
      role: "assistant",
      text: replyText,
    };
    setHistories((prev) => ({
      ...prev,
      [targetAgent]: [...prev[targetAgent], botMsg],
    }));
    setSending(false);

    if (navTarget) {
      const targetUrl = new URL(navTarget, window.location.origin);
      const curParams = new URLSearchParams(window.location.search);
      const alreadyOnTarget =
        window.location.pathname === targetUrl.pathname &&
        targetUrl.searchParams.get("tab") === curParams.get("tab");
      if (!alreadyOnTarget) {
        expectedNavRef.current = navTarget;
        router.push(navTarget);
      }
    }
  };

  useEffect(() => {
    handleSendRef.current = handleSend;
  });

  const handleVoiceInput = () => {
    if (typeof window === "undefined") return;
    const SpeechRec =
      (
        window as unknown as {
          SpeechRecognition?: new () => SpeechRecognitionLike;
          webkitSpeechRecognition?: new () => SpeechRecognitionLike;
        }
      ).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike })
        .webkitSpeechRecognition;

    if (!SpeechRec) {
      setInput(
        lang === "hi"
          ? "3 बीघा आलू खाद"
          : lang === "bn"
            ? "৩ বিঘা আলু NPK"
            : "NPK for 3 bigha potato"
      );
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = speechLang;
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

  const isSathi = activeAgent === "sathi";
  const presets = isSathi ? SATHI_PRESETS : VAI_PRESETS;

  return (
    <>
      <Suspense fallback={null}>
        <DualAiRouteWatcher
          expectedNavRef={expectedNavRef}
          onExternalNav={() => setIsOpen(false)}
        />
      </Suspense>
      {/* ONE Single Sleek Floating Button */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label="Open Agro AI Assistant"
        className="fixed bottom-20 right-4 z-50 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#336021] text-white ring-1 ring-[#172213]/10 shadow-[0_8px_24px_rgba(23,34,19,0.18)] hover:bg-[#274B18] transition-colors cursor-pointer md:bottom-5 md:right-5 md:h-auto md:w-auto md:gap-2 md:px-4 md:py-2.5"
      >
        <span className="relative flex items-center justify-center">
          <Sparkles className="h-5 w-5 md:h-4 md:w-4 text-white" />
          <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#E68C3A] ring-2 ring-[#336021] animate-pulse" />
        </span>
        <span className="hidden md:inline text-xs font-semibold text-white">
          Agro AI
        </span>
      </button>

      {/* ONE Unified AI Assistant Popup Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Agro AI Unified Assistant"
          className="fixed inset-x-3 bottom-20 z-50 flex max-h-[72dvh] flex-col rounded-3xl border border-[#D8D1BD] bg-white shadow-[0_20px_50px_rgba(23,34,19,0.18)] md:inset-x-auto md:bottom-20 md:right-5 md:w-full md:max-w-sm overflow-hidden"
        >
          {/* Drawer Header */}
          <div
            className={`flex items-center justify-between px-4 py-3 text-white transition-colors ${
              isSathi ? "bg-[#336021]" : "bg-[#9A4A0B]"
            }`}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              <div>
                <h3 className="text-sm font-bold">
                  {isSathi ? "Agro Sathi AI" : "Agro Vai AI"}
                </h3>
                <p className="text-[10px] text-white/90">
                  {isSathi
                    ? tr("Crop & Weather", "फसल और मौसम", "ফসল ও আবহাওয়া")
                    : tr("Mandi & Schemes", "मंडी और योजनाएं", "মান্ডি ও প্রকল্প")}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <div className="flex items-center rounded-full bg-white/15 p-0.5 text-[10px]">
                {(["en", "hi", "bn"] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLang(l)}
                    className={`rounded-full px-1.5 py-0.5 font-semibold cursor-pointer ${
                      lang === l ? "bg-white text-[#172213]" : "text-white/90 hover:text-white"
                    }`}
                  >
                    {l === "en" ? "EN" : l === "hi" ? "हिं" : "বাং"}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowKeyInput((v) => !v)}
                title={tr("Optional Gemini API Key", "वैकल्पिक Gemini API Key", "ঐচ্ছিক Gemini API Key")}
                className="rounded-full p-1.5 hover:bg-white/15 cursor-pointer"
              >
                <KeyRound className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close AI drawer"
                className="rounded-full p-1.5 hover:bg-white/15 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Internal Mode Tabs: Agro Sathi | Agro Vai */}
          <div className="grid grid-cols-2 gap-1.5 border-b border-[#D8D1BD] bg-[#F4F2EF] p-1.5">
            <button
              type="button"
              onClick={() => setActiveAgent("sathi")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                isSathi
                  ? "border-[#336021]/30 bg-[#EBF2E7] text-[#336021] shadow-xs"
                  : "border-transparent text-[#4A5544] hover:bg-[#ECE8DF] hover:text-[#172213]"
              }`}
            >
              <Sprout className="h-3.5 w-3.5" />
              <span>Agro Sathi (Crop)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveAgent("vai")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                !isSathi
                  ? "border-[#E68C3A]/50 bg-[#FDF2E6] text-[#9A4A0B] shadow-xs"
                  : "border-transparent text-[#4A5544] hover:bg-[#ECE8DF] hover:text-[#172213]"
              }`}
            >
              <Store className="h-3.5 w-3.5" />
              <span>Agro Vai (Mandi)</span>
            </button>
          </div>

          {showKeyInput && (
            <div className="border-b border-[#D8D1BD] bg-[#F4F2EF] px-4 py-2.5">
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
                className="w-full rounded-lg border border-[#D8D1BD] bg-white px-2.5 py-1.5 text-xs text-[#172213] placeholder:text-[#6C7566] focus:border-[#336021] focus:outline-none"
              />
            </div>
          )}

          {/* Chat History */}
          <div
            ref={scrollRef}
            className="flex max-h-60 min-h-[190px] flex-col gap-2.5 overflow-y-auto p-4 bg-[#F4F2EF]"
          >
            {histories[activeAgent].map((m) => (
              <div
                key={m.id}
                className={`flex flex-col max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  m.role === "user"
                    ? "self-end bg-[#336021] text-white"
                    : "self-start border border-[#D8D1BD] bg-[#ECE8DF] text-[#172213]"
                }`}
              >
                <span>{m.text}</span>
                {m.role === "assistant" && (
                  <button
                    type="button"
                    onClick={() => speakText(m.text)}
                    className="mt-1.5 inline-flex items-center gap-1 self-start text-[10px] font-medium text-[#4A5544] hover:text-[#336021] cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>{tr("Listen", "सुनें", "শুনুন")}</span>
                  </button>
                )}
              </div>
            ))}
            {sending && (
              <div className="self-start rounded-2xl border border-[#D8D1BD] bg-[#ECE8DF] px-3.5 py-2 text-xs text-[#6C7566]">
                ...
              </div>
            )}
          </div>

          {/* Quick Preset Chips (Wrapped cleanly with zero horizontal clip) */}
          <div className="flex flex-wrap gap-1.5 border-t border-[#D8D1BD] bg-white px-3 py-2.5">
            {presets.map((p, idx) => {
              const label = lang === "hi" ? p.hi : lang === "bn" ? p.bn : p.en;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(label)}
                  className="rounded-full border border-[#D8D1BD] bg-[#F4F2EF] px-2.5 py-1 text-[11px] font-medium text-[#4A5544] hover:border-[#336021]/40 hover:bg-[#EBF2E7] hover:text-[#336021] transition-colors cursor-pointer"
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-[#D8D1BD] bg-white p-3"
          >
            <button
              type="button"
              onClick={handleVoiceInput}
              aria-label="Voice input"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                listening
                  ? "border-[#E68C3A] bg-[#FDF2E6] text-[#9A4A0B] animate-pulse"
                  : "border-[#D8D1BD] bg-[#F4F2EF] text-[#4A5544] hover:bg-[#ECE8DF] hover:text-[#172213]"
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={tr(
                "Ask in EN / हिन्दी / বাংলা...",
                "हिन्दी, বাংলা या EN में पूछें...",
                "বাংলা, हिन्दी বা EN-এ জিজ্ঞাসা করুন..."
              )}
              className="flex-1 rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3 py-2.5 text-xs text-[#172213] placeholder:text-[#6C7566] focus:border-[#336021] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl cursor-pointer transition-colors ${
                isSathi ? "btn-primary" : "btn-harvest"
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
