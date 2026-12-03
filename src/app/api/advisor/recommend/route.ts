import { NextRequest, NextResponse } from "next/server";
import { WB_DISTRICTS } from "@/data/wbDistricts";
import {
  runTrainedAdvisorModel,
  type CropProfileInput,
  type DailyForecastPoint,
} from "@/lib/cropAdvisorEngine";
import type { CropId } from "@/data/cropSchedules";

const VALID_CROPS = new Set<CropId>(["paddy", "potato", "mustard", "wheat", "jute"]);

interface OpenMeteoDailyResponse {
  daily?: {
    time?: string[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    precipitation_sum?: number[];
    wind_speed_10m_max?: number[];
    relative_humidity_2m_mean?: number[];
  };
}

async function fetchDistrict7DayForecast(
  lat: number,
  lon: number
): Promise<DailyForecastPoint[] | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,relative_humidity_2m_mean&forecast_days=7&timezone=Asia%2FKolkata`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000), cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as OpenMeteoDailyResponse;
    const d = data.daily;
    if (!d?.time?.length) return null;

    return d.time.map((date, idx) => ({
      date,
      tempMax: d.temperature_2m_max?.[idx] ?? 30,
      tempMin: d.temperature_2m_min?.[idx] ?? 21,
      rainMm: d.precipitation_sum?.[idx] ?? 0,
      windKmh: d.wind_speed_10m_max?.[idx] ?? 9,
      humidityPct: d.relative_humidity_2m_mean?.[idx] ?? 70,
    }));
  } catch {
    return null;
  }
}

async function generateOptionalGeminiSummary(
  districtName: string,
  cropId: string,
  bigha: number,
  headline: string,
  reason: string
): Promise<string | undefined> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return undefined;

  try {
    const prompt = `You are a concise West Bengal Krishi Vigyan Kendra agronomist. In exactly 2 short plain-English sentences for a farmer, summarize this weather-reactive fertilizer decision without changing any numbers or dates: District=${districtName}, Crop=${cropId}, Area=${bigha} Bigha, Status="${headline}", Reason="${reason}".`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 120 },
        }),
        signal: AbortSignal.timeout(4500),
      }
    );

    if (!res.ok) return undefined;
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || undefined;
  } catch {
    return undefined;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<CropProfileInput>;

    const cropId: CropId =
      body.cropId && VALID_CROPS.has(body.cropId) ? body.cropId : "paddy";
    const bigha =
      typeof body.bigha === "number" && Number.isFinite(body.bigha) && body.bigha > 0
        ? Math.min(200, body.bigha)
        : 2;
    const sowingDate =
      typeof body.sowingDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.sowingDate)
        ? body.sowingDate
        : new Date(Date.now() - 22 * 86400000).toISOString().slice(0, 10);

    const district =
      WB_DISTRICTS.find((d) => d.id === body.districtId) ??
      WB_DISTRICTS.find((d) => d.id === "purba-bardhaman") ??
      WB_DISTRICTS[0];

    const normalizedInput: CropProfileInput = {
      cropId,
      bigha,
      sowingDate,
      districtId: district.id,
      irrigationType: body.irrigationType ?? "canal",
      soilStatus: body.soilStatus ?? "balanced",
      weatherScenario: body.weatherScenario ?? "live",
    };

    const liveForecast = await fetchDistrict7DayForecast(district.lat, district.lon);
    const recommendation = await runTrainedAdvisorModel(normalizedInput, liveForecast);

    const aiSummary = await generateOptionalGeminiSummary(
      district.name,
      cropId,
      bigha,
      recommendation.headline,
      recommendation.reason
    );

    return NextResponse.json({
      ...recommendation,
      ...(aiSummary ? { aiSummary } : {}),
      district: {
        id: district.id,
        name: district.name,
        bnName: district.bnName,
        soilType: district.soilType,
        phRange: district.phRange,
      },
      forecastSource: liveForecast ? "open-meteo-live" : "offline-fallback",
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: "Failed to compute weather-reactive crop recommendation.",
        detail: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 400 }
    );
  }
}
