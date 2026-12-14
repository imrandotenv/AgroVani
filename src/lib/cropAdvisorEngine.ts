import {
  getCropSchedule,
  type ApplicationMethod,
  type CropGrowthStage,
  type CropId,
  type LocalizedText,
} from "@/data/cropSchedules";

export type IrrigationType = "rainfed" | "canal" | "tubewell";
export type SoilStatus = "unknown" | "low-n" | "acidic" | "balanced";
export type WeatherScenario = "live" | "heavy-rain" | "high-humidity" | "heatwave";

export interface CropProfileInput {
  cropId: CropId;
  bigha: number;
  sowingDate: string; // YYYY-MM-DD
  districtId: string;
  irrigationType: IrrigationType;
  soilStatus: SoilStatus;
  weatherScenario?: WeatherScenario;
}

export interface DailyForecastPoint {
  date: string; // YYYY-MM-DD
  tempMax: number;
  tempMin: number;
  rainMm: number;
  windKmh: number;
  humidityPct: number;
}

export type WeatherDecisionStatus =
  | "APPLY_NOW"
  | "DELAY_RESCHEDULE"
  | "IRRIGATE_FIRST"
  | "FUNGAL_CAUTION"
  | "ON_TRACK";

export interface ScaledFertilizerDose {
  ureaKg: number;
  sspKg: number;
  mopKg: number;
  zincSulphateKg: number;
  boronKg: number;
  foliarNote?: string;
}

export interface StageTimelineItem {
  stageId: string;
  order: number;
  dayStart: number;
  dayEnd: number;
  stageName: LocalizedText;
  applicationMethod: ApplicationMethod;
  irrigationAdvice: LocalizedText;
  agronomicNotes: LocalizedText;
  doseForBigha: ScaledFertilizerDose;
  scheduledStartDate: string;
  scheduledEndDate: string;
  status: "completed" | "active" | "upcoming";
}

export interface SafeWindowDay {
  date: string;
  isSafe: boolean;
  reason: string;
  bestHours: string;
  rainMm: number;
  windKmh: number;
  tempMax: number;
  humidityPct: number;
}

export interface AdvisorScheduleOutput {
  cropAgeDays: number;
  currentStage: StageTimelineItem;
  decisionStatus: WeatherDecisionStatus;
  headline: string;
  reason: string;
  bestApplicationHours: string;
  headlineI18n: LocalizedText;
  reasonI18n: LocalizedText;
  bestApplicationHoursI18n: LocalizedText;
  recommendedDate: string;
  originalDate: string;
  shiftedByDays: number;
  weatherSnapshot: {
    today: DailyForecastPoint;
    rainNext48hMm: number;
    maxWindNext48hKmh: number;
    maxHumidityNext48hPct: number;
    maxTempNext48hC: number;
    scenarioApplied: WeatherScenario;
  };
  stageTimeline: StageTimelineItem[];
  next7DaysSafeWindows: SafeWindowDay[];
  engineMode: "icar-weather-rules" | "trained-ai-hybrid";
  aiSummary?: string;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function addDaysIso(baseIso: string, daysToAdd: number): string {
  const parsed = new Date(`${baseIso}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    const fallback = new Date();
    fallback.setUTCDate(fallback.getUTCDate() + daysToAdd);
    return fallback.toISOString().slice(0, 10);
  }
  parsed.setUTCDate(parsed.getUTCDate() + daysToAdd);
  return parsed.toISOString().slice(0, 10);
}

function diffDaysIso(fromIso: string, toIso: string): number {
  const from = new Date(`${fromIso}T00:00:00Z`);
  const to = new Date(`${toIso}T00:00:00Z`);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return 0;
  return Math.round((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));
}

function scaleDose(stage: CropGrowthStage, bigha: number): ScaledFertilizerDose {
  const safeBigha = Math.max(0.25, Math.min(200, Number.isFinite(bigha) ? bigha : 1));
  return {
    ureaKg: round1(stage.fertilizerSplit.ureaKg * safeBigha),
    sspKg: round1(stage.fertilizerSplit.sspKg * safeBigha),
    mopKg: round1(stage.fertilizerSplit.mopKg * safeBigha),
    zincSulphateKg: round1((stage.fertilizerSplit.zincSulphateKg ?? 0) * safeBigha),
    boronKg: round1((stage.fertilizerSplit.boronKg ?? 0) * safeBigha),
    foliarNote: stage.fertilizerSplit.foliarNote,
  };
}

/**
 * Generates deterministic 7-day fallback weather if Open-Meteo is unreachable,
 * and applies any judge-demo `weatherScenario` overrides cleanly.
 */
export function buildForecastWithScenario(
  liveForecast: DailyForecastPoint[] | null | undefined,
  scenario: WeatherScenario = "live",
  referenceDateIso: string = new Date().toISOString().slice(0, 10)
): DailyForecastPoint[] {
  const base: DailyForecastPoint[] =
    liveForecast && liveForecast.length >= 7
      ? liveForecast.slice(0, 7).map((d) => ({ ...d }))
      : Array.from({ length: 7 }, (_, i) => ({
          date: addDaysIso(referenceDateIso, i),
          tempMax: 30 + (i % 2),
          tempMin: 21,
          rainMm: i === 2 ? 3.2 : 0.8,
          windKmh: 9 + (i % 3),
          humidityPct: 68 + (i % 4) * 2,
        }));

  if (scenario === "heavy-rain") {
    base[0] = { ...base[0], rainMm: 24.5, windKmh: 18, humidityPct: 86, tempMax: 28 };
    base[1] = { ...base[1], rainMm: 16.0, windKmh: 16, humidityPct: 84, tempMax: 28 };
    base[2] = { ...base[2], rainMm: 2.1, windKmh: 10, humidityPct: 72, tempMax: 30 };
    base[3] = { ...base[3], rainMm: 0.4, windKmh: 8, humidityPct: 68, tempMax: 31 };
  } else if (scenario === "high-humidity") {
    base[0] = { ...base[0], rainMm: 2.4, windKmh: 9, humidityPct: 89, tempMax: 29, tempMin: 24 };
    base[1] = { ...base[1], rainMm: 1.8, windKmh: 8, humidityPct: 87, tempMax: 30, tempMin: 24 };
    base[2] = { ...base[2], rainMm: 0.9, windKmh: 10, humidityPct: 78, tempMax: 30, tempMin: 23 };
  } else if (scenario === "heatwave") {
    base[0] = { ...base[0], rainMm: 0, windKmh: 12, humidityPct: 38, tempMax: 39, tempMin: 27 };
    base[1] = { ...base[1], rainMm: 0, windKmh: 13, humidityPct: 40, tempMax: 38, tempMin: 26 };
    base[2] = { ...base[2], rainMm: 0.2, windKmh: 10, humidityPct: 46, tempMax: 35, tempMin: 25 };
  }

  return base;
}

function formatReadableDate(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const parsed = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(parsed);
}

/**
 * Evaluates whether a single forecast day is safe for fertilizer/spray application.
 */
function evaluateDayWindow(day: DailyForecastPoint, method: ApplicationMethod): SafeWindowDay {
  if (day.rainMm >= 10) {
    return {
      date: day.date,
      isSafe: false,
      reason: `Heavy rain (${day.rainMm.toFixed(1)} mm) risks Urea leaching & runoff`,
      bestHours: "Avoid application",
      rainMm: day.rainMm,
      windKmh: day.windKmh,
      tempMax: day.tempMax,
      humidityPct: day.humidityPct,
    };
  }
  if (method === "foliar-spray" && day.windKmh > 15) {
    return {
      date: day.date,
      isSafe: false,
      reason: `High wind (${Math.round(day.windKmh)} km/h) causes foliar spray drift`,
      bestHours: "Wait for wind < 15 km/h",
      rainMm: day.rainMm,
      windKmh: day.windKmh,
      tempMax: day.tempMax,
      humidityPct: day.humidityPct,
    };
  }
  if (day.tempMax >= 36 && day.rainMm < 1) {
    return {
      date: day.date,
      isSafe: false,
      reason: `Heatwave (${Math.round(day.tempMax)}°C) on dry soil risks volatilization`,
      bestHours: "Evening irrigation first, apply 6:00–8:00 AM next day",
      rainMm: day.rainMm,
      windKmh: day.windKmh,
      tempMax: day.tempMax,
      humidityPct: day.humidityPct,
    };
  }
  if (day.rainMm < 4 && day.windKmh < 16) {
    return {
      date: day.date,
      isSafe: true,
      reason: "Calm & dry window — optimal nutrient uptake",
      bestHours: "6:00 AM – 9:00 AM or 4:00 PM – 5:30 PM",
      rainMm: day.rainMm,
      windKmh: day.windKmh,
      tempMax: day.tempMax,
      humidityPct: day.humidityPct,
    };
  }
  return {
    date: day.date,
    isSafe: false,
    reason: `Borderline showers (${day.rainMm.toFixed(1)} mm) / breeze (${Math.round(day.windKmh)} km/h)`,
    bestHours: "Monitor morning radar before applying",
    rainMm: day.rainMm,
    windKmh: day.windKmh,
    tempMax: day.tempMax,
    humidityPct: day.humidityPct,
  };
}

/**
 * Core deterministic ICAR + Weather-Reactive Decision Engine.
 */
export function runDeterministicCropAdvisor(
  input: CropProfileInput,
  liveForecast?: DailyForecastPoint[] | null
): AdvisorScheduleOutput {
  const schedule = getCropSchedule(input.cropId);
  const scenario: WeatherScenario = input.weatherScenario ?? "live";
  const todayIso = liveForecast?.[0]?.date ?? new Date().toISOString().slice(0, 10);
  const forecast = buildForecastWithScenario(liveForecast, scenario, todayIso);

  const rawAge = diffDaysIso(input.sowingDate, todayIso);
  const cropAgeDays = Math.max(0, rawAge);

  const stageTimeline: StageTimelineItem[] = schedule.stages.map((stage) => {
    const status: StageTimelineItem["status"] =
      cropAgeDays > stage.dayEnd
        ? "completed"
        : cropAgeDays >= stage.dayStart
        ? "active"
        : "upcoming";
    return {
      stageId: stage.stageId,
      order: stage.order,
      dayStart: stage.dayStart,
      dayEnd: stage.dayEnd,
      stageName: stage.stageName,
      applicationMethod: stage.applicationMethod,
      irrigationAdvice: stage.irrigationAdvice,
      agronomicNotes: stage.agronomicNotes,
      doseForBigha: scaleDose(stage, input.bigha),
      scheduledStartDate: addDaysIso(input.sowingDate, stage.dayStart),
      scheduledEndDate: addDaysIso(input.sowingDate, stage.dayEnd),
      status,
    };
  });

  const activeStage = stageTimeline.find((s) => s.status === "active");
  const nextUpcomingStage = stageTimeline.find((s) => s.status === "upcoming");
  const currentStage =
    activeStage ?? nextUpcomingStage ?? stageTimeline[stageTimeline.length - 1];

  const today = forecast[0];
  const next48h = forecast.slice(0, 2);
  const rainNext48hMm = round1(next48h.reduce((sum, d) => sum + d.rainMm, 0));
  const maxWindNext48hKmh = round1(Math.max(...next48h.map((d) => d.windKmh)));
  const maxHumidityNext48hPct = Math.round(Math.max(...next48h.map((d) => d.humidityPct)));
  const maxTempNext48hC = round1(Math.max(...next48h.map((d) => d.tempMax)));

  const next7DaysSafeWindows = forecast.map((day) =>
    evaluateDayWindow(day, currentStage.applicationMethod)
  );

  const originalDate =
    cropAgeDays >= currentStage.dayStart && cropAgeDays <= currentStage.dayEnd
      ? today.date
      : currentStage.scheduledStartDate;

  const nextSafeDay = next7DaysSafeWindows.find((w) => w.isSafe);
  const hasSoilDose =
    currentStage.doseForBigha.ureaKg > 0 ||
    currentStage.doseForBigha.sspKg > 0 ||
    currentStage.doseForBigha.mopKg > 0;

  let decisionStatus: WeatherDecisionStatus = "ON_TRACK";
  let headline = `On Track — Next Stage: ${currentStage.stageName.en}`;
  const startLabel = formatReadableDate(currentStage.scheduledStartDate);
  let reason = `Crop is ${cropAgeDays} days old. Next scheduled window opens on ${startLabel}.`;
  let bestApplicationHours = "6:00 AM – 9:00 AM";
  let headlineI18n: LocalizedText = {
    en: headline,
    hi: `सही गति — अगला चरण: ${currentStage.stageName.hi}`,
    bn: `সঠিক পথে — পরবর্তী স্তর: ${currentStage.stageName.bn}`,
  };
  let reasonI18n: LocalizedText = {
    en: reason,
    hi: `फसल ${cropAgeDays} दिन की है। अगली खाद खिड़की ${startLabel} से खुलेगी।`,
    bn: `ফসলের বয়স ${cropAgeDays} দিন। পরবর্তী সার প্রয়োগের সময় ${startLabel} থেকে শুরু।`,
  };
  let bestApplicationHoursI18n: LocalizedText = {
    en: bestApplicationHours,
    hi: "सुबह 6:00 – 9:00 बजे",
    bn: "সকাল ৬:০০ – ৯:০০ টা",
  };
  let recommendedDate = originalDate;

  const isStageWindowNear = Boolean(activeStage) || diffDaysIso(today.date, currentStage.scheduledStartDate) <= 2;

  if (isStageWindowNear) {
    // 1. Heavy Rain (>10 mm in next 48h)
    if (rainNext48hMm > 10) {
      decisionStatus = "DELAY_RESCHEDULE";
      recommendedDate = nextSafeDay ? nextSafeDay.date : addDaysIso(today.date, 3);
      const recLabel = formatReadableDate(recommendedDate);
      headline = `Delay Application — ${rainNext48hMm} mm Rain Forecast in 48h`;
      reason =
        currentStage.applicationMethod === "foliar-spray"
          ? `Heavy rain (${rainNext48hMm} mm) in the next 48 hours will wash off foliar sprays. Reschedule to ${recLabel} when rain drops below 4 mm.`
          : `Heavy rain (${rainNext48hMm} mm) in the next 48 hours will cause Urea leaching and runoff loss. Auto-shifted application to dry window on ${recLabel}.`;
      bestApplicationHours = "Wait for dry window (6:00 AM – 9:00 AM)";
      headlineI18n = {
        en: headline,
        hi: `खाद टालें — 48 घंटे में ${rainNext48hMm} mm भारी बारिश`,
        bn: `সার পিছিয়ে দিন — ৪৮ ঘণ্টায় ${rainNext48hMm} mm ভারী বৃষ্টির পূর্বাভাস`,
      };
      reasonI18n = {
        en: reason,
        hi: `अगले 48 घंटों में ${rainNext48hMm} mm बारिश से यूरिया बह जाएगी और नुकसान होगा। सुरक्षित सूखे दिन (${recLabel}) पर डालें।`,
        bn: `আগামী ৪৮ ঘণ্টায় ${rainNext48hMm} mm ভারী বৃষ্টিতে ইউরিয়া ধুয়ে যাবে। নিরাপদ শুকনো দিনে (${recLabel}) প্রয়োগ করুন।`,
      };
      bestApplicationHoursI18n = {
        en: bestApplicationHours,
        hi: "सूखे मौसम की प्रतीक्षा करें (सुबह 6:00 – 9:00 बजे)",
        bn: "শুকনো দিনের জন্য অপেক্ষা করুন (সকাল ৬:০০ – ৯:০০ টা)",
      };
    }
    // 2. High Wind (>15 km/h) for foliar spray
    else if (currentStage.applicationMethod === "foliar-spray" && maxWindNext48hKmh > 15) {
      decisionStatus = "DELAY_RESCHEDULE";
      recommendedDate = nextSafeDay ? nextSafeDay.date : addDaysIso(today.date, 2);
      const recLabel = formatReadableDate(recommendedDate);
      headline = `Delay Foliar Spray — High Wind (${maxWindNext48hKmh} km/h)`;
      reason = `Wind speed exceeds 15 km/h, causing severe spray drift and uneven leaf coverage. Wait for calm morning (6:00–9:00 AM) or evening window on ${recLabel}.`;
      bestApplicationHours = "6:00 AM – 8:30 AM (calm air < 12 km/h)";
      headlineI18n = {
        en: headline,
        hi: `छिड़काव टालें — तेज हवा (${maxWindNext48hKmh} km/h)`,
        bn: `স্প্রে পিছিয়ে দিন — ঝোড়ো হাওয়া (${maxWindNext48hKmh} km/h)`,
      };
      reasonI18n = {
        en: reason,
        hi: `हवा 15 km/h से तेज है, जिससे दवा उड़ जाएगी। शांत सुबह या ${recLabel} को छिड़काव करें।`,
        bn: `বাতাসের গতি ১৫ কিমি/ঘণ্টার বেশি হওয়ায় স্প্রে উড়ে যাবে। ${recLabel} তারিখে শান্ত সকালে স্প্রে করুন।`,
      };
      bestApplicationHoursI18n = {
        en: bestApplicationHours,
        hi: "सुबह 6:00 – 8:30 बजे (शांत हवा < 12 km/h)",
        bn: "সকাল ৬:০০ – ৮:৩০ টা (শান্ত বাতাস < ১২ km/h)",
      };
    }
    // 3. High Humidity (>82% and temp 22–33°C) -> Fungal Caution
    else if (
      maxHumidityNext48hPct > 82 &&
      today.tempMax >= 22 &&
      today.tempMax <= 33
    ) {
      decisionStatus = "FUNGAL_CAUTION";
      recommendedDate = today.date;
      headline = `Fungal Caution (${maxHumidityNext48hPct}% RH) — Hold Extra Nitrogen`;
      reason = `Prolonged humidity above 82% at 22–33°C triggers Rice Blast, Sheath Blight, and Potato Late Blight. Hold excess Urea top-dressing and inspect lower leaves in Crop Doctor first.`;
      bestApplicationHours = "Inspect leaves 7:00 AM – 9:00 AM before any spray";
      headlineI18n = {
        en: headline,
        hi: `फफूंद चेतावनी (${maxHumidityNext48hPct}% नमी) — अतिरिक्त यूरिया रोकें`,
        bn: `ছত্রাক সতর্কতা (${maxHumidityNext48hPct}% আর্দ্রতা) — বাড়তি ইউরিয়া বন্ধ রাখুন`,
      };
      reasonI18n = {
        en: reason,
        hi: `82% से अधिक नमी और 22–33°C तापमान में धान ब्लास्ट और आलू झुलसा फैलता है। अतिरिक्त यूरिया रोकें और पहले फसल डॉक्टर में पत्तियां जांचें।`,
        bn: `৮২%-এর বেশি আর্দ্রতা ও ২২–৩৩°C তাপমাত্রায় ধানের ব্লাস্ট ও আলুর ধসা রোগ বাড়ে। বাড়তি ইউরিয়া থামিয়ে আগে ফসল ডাক্তারে পাতা পরীক্ষা করুন।`,
      };
      bestApplicationHoursI18n = {
        en: bestApplicationHours,
        hi: "किसी भी छिड़काव से पहले सुबह 7:00 – 9:00 बजे पत्तियां जांचें",
        bn: "যেকোনো স্প্রের আগে সকাল ৭:০০ – ৯:০০ টায় পাতা পরীক্ষা করুন",
      };
    }
    // 4. Heatwave / Dry Spell (tempMax >= 36°C and 48h rain < 1 mm)
    else if (maxTempNext48hC >= 36 && rainNext48hMm < 1) {
      decisionStatus = "IRRIGATE_FIRST";
      recommendedDate = addDaysIso(today.date, 1);
      const recLabel = formatReadableDate(recommendedDate);
      headline = `Irrigate First — ${maxTempNext48hC}°C Dry Heat Risk`;
      reason =
        input.irrigationType === "rainfed"
          ? `Dry heat (${maxTempNext48hC}°C, <1 mm rain) on rainfed soil causes rapid Urea volatilization and root scorch. Wait for soil moisture or light shower before applying.`
          : `Applying Urea on dry ${maxTempNext48hC}°C soil causes ammonia volatilization & root burn. Give light ${input.irrigationType} irrigation this evening, then apply fertilizer tomorrow morning (${recLabel}).`;
      bestApplicationHours = "Irrigate 5:00 PM today → Apply Urea 6:00 AM – 8:00 AM tomorrow";
      headlineI18n = {
        en: headline,
        hi: `पहले सिंचाई करें — ${maxTempNext48hC}°C सूखी गर्मी का खतरा`,
        bn: `আগে সেচ দিন — ${maxTempNext48hC}°C শুকনো তাপপ্রবাহের ঝুঁকি`,
      };
      reasonI18n = {
        en: reason,
        hi: `${maxTempNext48hC}°C सूखी गर्मी में सूखी मिट्टी पर यूरिया डालने से गैस बनकर उड़ जाएगी और जड़ें जल सकती हैं। आज शाम हल्की सिंचाई करें, फिर कल सुबह (${recLabel}) खाद डालें।`,
        bn: `${maxTempNext48hC}°C শুকনো গরমে শুষ্ক মাটিতে ইউরিয়া দিলে উড়ে যাবে ও শিকড় পুড়ে যেতে পারে। আজ বিকেলে হালকা সেচ দিয়ে আগামীকাল সকালে (${recLabel}) সার দিন।`,
      };
      bestApplicationHoursI18n = {
        en: bestApplicationHours,
        hi: "आज शाम 5:00 बजे सिंचाई → कल सुबह 6:00 – 8:00 बजे खाद",
        bn: "আজ বিকেল ৫:০০ টায় সেচ → আগামীকাল সকাল ৬:০০ – ৮:০০ টায় সার",
      };
    }
    // 5. Favorable Window -> APPLY_NOW
    else {
      decisionStatus = "APPLY_NOW";
      recommendedDate = today.date;
      headline = hasSoilDose
        ? `Apply Now — ${currentStage.stageName.en} Dose Ready`
        : `Favorable Window — ${currentStage.stageName.en}`;
      reason = `Calm wind (${today.windKmh} km/h), low rain risk (${rainNext48hMm} mm/48h), and moderate humidity (${today.humidityPct}%) give optimal nutrient uptake for ${input.bigha} Bigha.`;
      bestApplicationHours = "6:00 AM – 9:00 AM or 4:00 PM – 5:30 PM";
      headlineI18n = {
        en: headline,
        hi: hasSoilDose
          ? `अभी डालें — ${currentStage.stageName.hi} खुराक तैयार`
          : `अनुकूल मौसम — ${currentStage.stageName.hi}`,
        bn: hasSoilDose
          ? `এখনই দিন — ${currentStage.stageName.bn} মাত্রা প্রস্তুত`
          : `অনুকূল আবহাওয়া — ${currentStage.stageName.bn}`,
      };
      reasonI18n = {
        en: reason,
        hi: `शांत हवा (${today.windKmh} km/h), कम बारिश (${rainNext48hMm} mm) और संतुलित नमी (${today.humidityPct}%) के कारण ${input.bigha} बीघा के लिए यह सबसे उत्तम समय है।`,
        bn: `শান্ত বাতাস (${today.windKmh} km/h), কম বৃষ্টি (${rainNext48hMm} mm) ও সঠিক আর্দ্রতায় (${today.humidityPct}%) ${input.bigha} বিঘা জমির জন্য এটি সেরা সময়।`,
      };
      bestApplicationHoursI18n = {
        en: bestApplicationHours,
        hi: "सुबह 6:00 – 9:00 या शाम 4:00 – 5:30 बजे",
        bn: "সকাল ৬:০০ – ৯:০০ বা বিকেল ৪:০০ – ৫:৩০ টা",
      };
    }
  }

  // Append soil-status guidance cleanly without changing base ICAR kg math
  if (input.soilStatus === "acidic") {
    reason += " [Acidic Soil Note: Pair basal SSP with 30 kg/Bigha agricultural lime 10 days pre-sowing.]";
    reasonI18n.en = reason;
    reasonI18n.hi += " [अम्लीय मिट्टी नोट: बुवाई से 10 दिन पहले 30 kg/बीघा कृषि चूना मिलाएं।]";
    reasonI18n.bn += " [অম্লীয় মাটি নোট: বপনের ১০ দিন আগে ৩০ কেজি/বিঘা কৃষি চুন মেশান।]";
  } else if (input.soilStatus === "low-n") {
    reason += " [Low-N Soil Note: Split Urea strictly as scheduled; never apply in a single heavy dump.]";
    reasonI18n.en = reason;
    reasonI18n.hi += " [कम नाइट्रोजन नोट: यूरिया को हमेशा तय किस्तों में ही डालें।]";
    reasonI18n.bn += " [কম নাইট্রোজেন নোট: ইউরিয়া সবসময় নির্ধারিত কিস্তিতে ভাগ করে দিন।]";
  }

  const shiftedByDays = Math.max(0, diffDaysIso(originalDate, recommendedDate));

  return {
    cropAgeDays,
    currentStage,
    decisionStatus,
    headline,
    reason,
    bestApplicationHours,
    headlineI18n,
    reasonI18n,
    bestApplicationHoursI18n,
    recommendedDate,
    originalDate,
    shiftedByDays,
    weatherSnapshot: {
      today,
      rainNext48hMm,
      maxWindNext48hKmh,
      maxHumidityNext48hPct,
      maxTempNext48hC,
      scenarioApplied: scenario,
    },
    stageTimeline,
    next7DaysSafeWindows,
    engineMode: "icar-weather-rules",
  };
}

/**
 * Future Trained AI / ONNX Plug-in Hook:
 * When `NEXT_PUBLIC_TRAINED_AI_URL` (or an ONNX inference microservice) is configured,
 * this adapter sends `{ input, forecast }` to the trained model endpoint and merges its
 * prediction with the deterministic ICAR stage timeline. When unconfigured or offline,
 * it cleanly falls back to `runDeterministicCropAdvisor` (`engineMode: 'icar-weather-rules'`).
 */
export async function runTrainedAdvisorModel(
  input: CropProfileInput,
  liveForecast?: DailyForecastPoint[] | null
): Promise<AdvisorScheduleOutput> {
  const deterministic = runDeterministicCropAdvisor(input, liveForecast);
  const modelEndpoint = process.env.NEXT_PUBLIC_TRAINED_AI_URL?.trim();

  if (!modelEndpoint) {
    return deterministic;
  }

  try {
    const res = await fetch(modelEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        input,
        forecast: deterministic.next7DaysSafeWindows,
        baseline: deterministic,
      }),
      signal: AbortSignal.timeout(4500),
    });

    if (!res.ok) {
      return deterministic;
    }

    const predicted = (await res.json()) as Partial<AdvisorScheduleOutput>;
    return {
      ...deterministic,
      decisionStatus: predicted.decisionStatus ?? deterministic.decisionStatus,
      headline: predicted.headline ?? deterministic.headline,
      reason: predicted.reason ?? deterministic.reason,
      recommendedDate: predicted.recommendedDate ?? deterministic.recommendedDate,
      shiftedByDays:
        typeof predicted.shiftedByDays === "number"
          ? predicted.shiftedByDays
          : deterministic.shiftedByDays,
      engineMode: "trained-ai-hybrid",
    };
  } catch {
    return deterministic;
  }
}
