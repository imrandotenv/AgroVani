export interface NpkCropRate {
  id: "paddy" | "potato" | "mustard" | "wheat" | "jute";
  name: string;
  hiName: string;
  bnName: string;
  seedKgPerBigha: number;
  ureaKgPerBigha: number;
  sspKgPerBigha: number;
  mopKgPerBigha: number;
  splitSchedule: string;
  hiSplitSchedule: string;
  bnSplitSchedule: string;
}

export const WB_NPK_RATES: NpkCropRate[] = [
  {
    id: "paddy",
    name: "Paddy / Aman & Boro Dhan",
    hiName: "धान (अमन और बोरो)",
    bnName: "ধান (আমন ও বোরো)",
    seedKgPerBigha: 8,
    ureaKgPerBigha: 18,
    sspKgPerBigha: 25,
    mopKgPerBigha: 10,
    splitSchedule:
      "Basal (Transplanting): 100% SSP + 50% MOP + 25% Urea. Top-dress remaining Urea at 21 & 42 DAT; remaining MOP at panicle initiation.",
    hiSplitSchedule:
      "रोपाई के समय (बेसल): 100% SSP + 50% MOP + 25% यूरिया। शेष यूरिया 21 व 42 दिन पर और शेष MOP बाली निकलते समय दें।",
    bnSplitSchedule:
      "মূল সার (রোপণের সময়): ১০০% SSP + ৫০% MOP + ২৫% ইউরিয়া। বাকি ইউরিয়া ২১ ও ৪২ দিনে এবং বাকি MOP থোড় আসার সময় দিন।",
  },
  {
    id: "potato",
    name: "Potato — Kufri Jyoti / Pokhraj",
    hiName: "आलू — कुफरी ज्योति / पुखराज",
    bnName: "আলু — কুফরি জ্যোতি / পোখরাজ",
    seedKgPerBigha: 250,
    ureaKgPerBigha: 35,
    sspKgPerBigha: 60,
    mopKgPerBigha: 30,
    splitSchedule:
      "Basal (Furrow planting): 100% SSP + 100% MOP + 50% Urea. Top-dress remaining 50% Urea at 30 days during earthing-up.",
    hiSplitSchedule:
      "बुवाई के समय (बेसल): 100% SSP + 100% MOP + 50% यूरिया। 30 दिन बाद मिट्टी चढ़ाते समय शेष 50% यूरिया दें।",
    bnSplitSchedule:
      "মূল সার (বপনের সময়): ১০০% SSP + ১০০% MOP + ৫০% ইউরিয়া। ৩০ দিনে মাটি দেওয়ার সময় বাকি ৫০% ইউরিয়া দিন।",
  },
  {
    id: "mustard",
    name: "Mustard — Sarisha B-9",
    hiName: "सरसों — B-9",
    bnName: "সরিষা (বি-৯)",
    seedKgPerBigha: 1.5,
    ureaKgPerBigha: 15,
    sspKgPerBigha: 20,
    mopKgPerBigha: 8,
    splitSchedule:
      "Basal: 100% SSP + 100% MOP + 50% Urea. Top-dress remaining 50% Urea at 25–30 days after first light irrigation.",
    hiSplitSchedule:
      "बुवाई (बेसल): 100% SSP + 100% MOP + 50% यूरिया। पहली हल्की सिंचाई के बाद 25–30 दिन पर शेष 50% यूरिया दें।",
    bnSplitSchedule:
      "মূল সার: ১০০% SSP + ১০০% MOP + ৫০% ইউরিয়া। প্রথম সেচের পর ২৫–৩০ দিনে বাকি ৫০% ইউরিয়া দিন।",
  },
  {
    id: "wheat",
    name: "Wheat — HD-2967",
    hiName: "गेहूँ — HD-2967",
    bnName: "গম (HD-2967)",
    seedKgPerBigha: 16,
    ureaKgPerBigha: 22,
    sspKgPerBigha: 25,
    mopKgPerBigha: 10,
    splitSchedule:
      "Basal (Sowing): 100% SSP + 100% MOP + 50% Urea. Top-dress remaining 50% Urea at Crown Root Initiation (21 DAS).",
    hiSplitSchedule:
      "बुवाई के समय (बेसल): 100% SSP + 100% MOP + 50% यूरिया। पहली सिंचाई (21 दिन) पर शेष 50% यूरिया दें।",
    bnSplitSchedule:
      "মূল সার: ১০০% SSP + ১০০% MOP + ৫০% ইউরিয়া। ২১ দিনে প্রথম সেচের সময় বাকি ৫০% ইউরিয়া দিন।",
  },
  {
    id: "jute",
    name: "Jute — JRO-524",
    hiName: "जूट / पटसन — JRO-524",
    bnName: "পাট (JRO-524)",
    seedKgPerBigha: 1.2,
    ureaKgPerBigha: 14,
    sspKgPerBigha: 15,
    mopKgPerBigha: 8,
    splitSchedule:
      "Basal: 100% SSP + 100% MOP + 33% Urea. Top-dress remaining Urea in two equal splits at 25 & 45 DAS after weeding.",
    hiSplitSchedule:
      "बुवाई (बेसल): 100% SSP + 100% MOP + 33% यूरिया। निराई के बाद 25 और 45 दिन पर शेष यूरिया दो भागों में दें।",
    bnSplitSchedule:
      "মূল সার: ১০০% SSP + ১০০% MOP + ৩৩% ইউরিয়া। নিড়ানির পর ২৫ ও ৪৫ দিনে বাকি ইউরিয়া দুই ভাগে দিন।",
  },
];
