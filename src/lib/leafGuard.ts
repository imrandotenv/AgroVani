export interface LeafAnalysisResult {
  isLeaf: boolean;
  confidencePct: number;
  greenPct: number;
  yellowPct: number;
  condition: string;
  chemicalRemedy: string;
  organicRemedy: string;
  message: string;
}

export function analyzeLeafCanvas(canvas: HTMLCanvasElement): LeafAnalysisResult {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return {
      isLeaf: false,
      confidencePct: 0,
      greenPct: 0,
      yellowPct: 0,
      condition: "Unknown",
      chemicalRemedy: "",
      organicRemedy: "",
      message:
        "No crop leaf detected — please capture a clear daylight close-up of the affected leaf.",
    };
  }

  const { width, height } = canvas;
  const imgData = ctx.getImageData(0, 0, width, height).data;

  let greenPixels = 0;
  let yellowChlorosisPixels = 0;
  let brownLesionPixels = 0;
  let nearWhitePixels = 0;
  let totalSampled = 0;

  for (let i = 0; i < imgData.length; i += 16) {
    const r = imgData[i];
    const g = imgData[i + 1];
    const b = imgData[i + 2];
    totalSampled++;

    // Healthy / chlorophyll green spectrum
    if (g > b + 14 && g >= r - 12 && g > 45) {
      greenPixels++;
    }
    // Yellowing / nitrogen chlorosis leaf tone
    else if (r > 130 && g > 120 && b < 95 && Math.abs(r - g) < 55) {
      yellowChlorosisPixels++;
    }
    // Brown necrotic / blast spot tone
    else if (r > 90 && g > 50 && g < r - 15 && b < g) {
      brownLesionPixels++;
    }

    if (r > 235 && g > 235 && b > 235) {
      nearWhitePixels++;
    }
  }

  const total = Math.max(1, totalSampled);
  const greenPct = Math.round((greenPixels / total) * 100);
  const yellowPct = Math.round((yellowChlorosisPixels / total) * 100);
  const brownPct = Math.round((brownLesionPixels / total) * 100);
  const whitePct = Math.round((nearWhitePixels / total) * 100);
  const organicLeafPct = greenPct + yellowPct;

  // Reject logos, white backgrounds, screenshots, or non-plant objects
  if (whitePct > 65 || greenPct < 10 || organicLeafPct < 16) {
    return {
      isLeaf: false,
      confidencePct: Math.max(12, organicLeafPct),
      greenPct,
      yellowPct,
      condition: "Non-Leaf Surface",
      chemicalRemedy: "",
      organicRemedy: "",
      message:
        "No crop leaf detected — please capture a clear daylight close-up of the affected leaf.",
    };
  }

  if (brownPct > 18) {
    return {
      isLeaf: true,
      confidencePct: Math.min(94, 72 + Math.round(brownPct / 2)),
      greenPct,
      yellowPct,
      condition: "Fungal Leaf Spot / Early Blast Risk",
      chemicalRemedy:
        "Spray Tricyclazole 75% WP @ 0.6 g/L water or Mancozeb 75% WP @ 2.5 g/L.",
      organicRemedy:
        "Spray Pseudomonas fluorescens @ 5 g/L water and avoid excess Urea.",
      message: "Leaf verified with necrotic spots detected.",
    };
  }

  if (yellowPct > 20) {
    return {
      isLeaf: true,
      confidencePct: Math.min(95, 74 + Math.round(yellowPct / 3)),
      greenPct,
      yellowPct,
      condition: "Mild Nitrogen Chlorosis",
      chemicalRemedy:
        "Apply 10 kg Urea/Bigha top-dressing and drain excess stagnant water.",
      organicRemedy:
        "Apply Vermicompost @ 250 kg/Bigha or Neem-coated Urea split dose.",
      message: "Leaf verified with yellowing chlorosis detected.",
    };
  }

  return {
    isLeaf: true,
    confidencePct: Math.min(97, 78 + Math.round(greenPct / 5)),
    greenPct,
    yellowPct,
    condition: "Healthy Chlorophyll Canopy",
    chemicalRemedy:
      "No chemical spray needed. Continue balanced NPK schedule per Bigha.",
    organicRemedy:
      "Preventive Neem Oil (1500 ppm) @ 2 ml/L every 15 days in calm weather.",
    message: "Healthy crop leaf verified.",
  };
}
