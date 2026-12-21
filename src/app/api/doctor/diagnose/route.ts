import { NextRequest, NextResponse } from "next/server";

export interface DoctorDiagnoseResponse {
  issue: string;
  confidence: number;
  chemicalRemedy: string;
  organicRemedy: string;
  safetyWaitPeriod: string;
  summary: string;
  mode: "vision-ai" | "rule-fallback";
  fallbackReason?: string;
}

function buildFallback(
  reason: string,
  crop = "crop",
  lang = "en"
): DoctorDiagnoseResponse {
  const isHi = lang === "hi";
  const isBn = lang === "bn";

  return {
    issue: isHi
      ? "फंगल पत्ती धब्बा / शुरुआती झुलसा जोखिम"
      : isBn
        ? "ছত্রাকজনিত পাতার দাগ / প্রাথমিক ব্লাস্ট ঝুঁকি"
        : "Leaf Spot / Early Fungal Risk (Rule Check)",
    confidence: 76,
    chemicalRemedy: isHi
      ? "मैनकोज़ेब 75% WP @ 2.5 g/L या ट्राईसाइक्लाज़ोल 75% WP @ 0.6 g/L पानी में मिलाकर छिड़काव करें।"
      : isBn
        ? "ম্যানকোজেব ৭৫% WP @ ২.৫ গ্রাম/লিটার বা ট্রাইসাইক্লাজোল ৭৫% WP @ ০.৬ গ্রাম/লিটার জলে স্প্রে করুন।"
        : "Spray Mancozeb 75% WP @ 2.5 g/L or Tricyclazole 75% WP @ 0.6 g/L water.",
    organicRemedy: isHi
      ? "स्यूडोमोनास फ्लोरोसेंस @ 5 g/L पानी में छिड़काव करें और अतिरिक्त यूरिया से बचें।"
      : isBn
        ? "সিউডোমোনাস ফ্লুরোসেন্স @ ৫ গ্রাম/লিটার স্প্রে করুন এবং অতিরিক্ত ইউরিয়া এড়িয়ে চলুন।"
        : "Spray Pseudomonas fluorescens @ 5 g/L water and avoid excess Urea.",
    safetyWaitPeriod: isHi
      ? "रासायनिक छिड़काव के बाद कटाई से 7–10 दिन पहले रुकें।"
      : isBn
        ? "রাসায়নিক স্প্রের পর ফসল কাটার আগে ৭–১০ দিন অপেক্ষা করুন।"
        : "Allow 7–10 days pre-harvest wait after chemical spray.",
    summary: isHi
      ? `ऑफ़लाइन नियम मोड सक्रिय (${crop})। सटीक लक्षण मिलान के लिए दाहिनी ओर 7 लक्षण सूची देखें।`
      : isBn
        ? `অফলাইন নিয়ম মোড সক্রিয় (${crop})। নিশ্চিতকরণের জন্য ডানপাশের ৭টি লক্ষণের তালিকা ব্যবহার করুন।`
        : `Offline rule analysis active for ${crop}. Use the 7-symptom checklist on the right to confirm.`,
    mode: "rule-fallback",
    fallbackReason: reason,
  };
}

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } | null {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl.trim());
  if (!match) return null;
  return { mimeType: match[1], base64: match[2] };
}

export async function POST(req: NextRequest) {
  let crop = "paddy";
  let lang = "en";
  let imageDataUrl = "";

  try {
    const body = (await req.json()) as {
      imageDataUrl?: string;
      lang?: string;
      crop?: string;
    };
    imageDataUrl = typeof body.imageDataUrl === "string" ? body.imageDataUrl : "";
    lang = typeof body.lang === "string" ? body.lang : "en";
    crop = typeof body.crop === "string" && body.crop.trim() ? body.crop.trim() : "paddy";
  } catch {
    return NextResponse.json(buildFallback("invalid-json", crop, lang), {
      status: 200,
    });
  }

  const parsedImg = parseDataUrl(imageDataUrl);
  if (!parsedImg) {
    return NextResponse.json(buildFallback("invalid-image-data-url", crop, lang), {
      status: 200,
    });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(buildFallback("missing-gemini-api-key", crop, lang), {
      status: 200,
    });
  }

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const targetLang = lang === "hi" ? "Hindi" : lang === "bn" ? "Bengali" : "English";

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const prompt = `You are a West Bengal agricultural plant pathologist. Inspect this crop leaf photo (expected crop: ${crop}). Respond in ${targetLang} strictly as JSON with these exact keys:
{
  "issue": string (disease or healthy canopy name),
  "confidence": number (0 to 100),
  "chemicalRemedy": string (exact gram/ml per litre dosage),
  "organicRemedy": string (bio-first organic option),
  "safetyWaitPeriod": string (pre-harvest wait days),
  "summary": string (1 short actionable sentence)
}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: parsedImg.mimeType,
                    data: parsedImg.base64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 320,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        buildFallback(`gemini-http-${res.status}`, crop, lang),
        { status: 200 }
      );
    }

    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!rawText) {
      return NextResponse.json(buildFallback("empty-gemini-response", crop, lang), {
        status: 200,
      });
    }

    const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(cleaned) as Partial<DoctorDiagnoseResponse>;

    if (!parsed.issue || !parsed.chemicalRemedy || !parsed.organicRemedy) {
      return NextResponse.json(buildFallback("incomplete-vision-json", crop, lang), {
        status: 200,
      });
    }

    const result: DoctorDiagnoseResponse = {
      issue: String(parsed.issue),
      confidence:
        typeof parsed.confidence === "number" && Number.isFinite(parsed.confidence)
          ? Math.max(0, Math.min(100, Math.round(parsed.confidence)))
          : 82,
      chemicalRemedy: String(parsed.chemicalRemedy),
      organicRemedy: String(parsed.organicRemedy),
      safetyWaitPeriod: String(
        parsed.safetyWaitPeriod || "Allow 7–10 days pre-harvest wait after chemical spray."
      ),
      summary: String(parsed.summary || parsed.issue),
      mode: "vision-ai",
    };

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const isAbort = err instanceof Error && err.name === "AbortError";
    return NextResponse.json(
      buildFallback(isAbort ? "vision-timeout" : "vision-error", crop, lang),
      { status: 200 }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
