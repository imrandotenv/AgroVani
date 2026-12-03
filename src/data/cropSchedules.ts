import type { NpkCropRate } from "@/data/npkRates";

export type CropId = NpkCropRate["id"];

export type ApplicationMethod = "soil-basal" | "top-dress" | "foliar-spray";

export interface LocalizedText {
  en: string;
  hi: string;
  bn: string;
}

export interface FertilizerSplitPerBigha {
  ureaKg: number;
  sspKg: number;
  mopKg: number;
  zincSulphateKg?: number;
  boronKg?: number;
  foliarNote?: string;
}

export interface CropGrowthStage {
  stageId: string;
  order: number;
  dayStart: number;
  dayEnd: number;
  stageName: LocalizedText;
  fertilizerSplit: FertilizerSplitPerBigha;
  applicationMethod: ApplicationMethod;
  irrigationAdvice: LocalizedText;
  agronomicNotes: LocalizedText;
}

export interface CropScheduleProfile {
  cropId: CropId;
  cropName: LocalizedText;
  totalDurationDays: number;
  stages: CropGrowthStage[];
}

export const CROP_SCHEDULES: Record<CropId, CropScheduleProfile> = {
  paddy: {
    cropId: "paddy",
    cropName: {
      en: "Paddy (Aman / Boro Dhan)",
      hi: "धान (अमन / बोरो)",
      bn: "ধান (আমন / বোরো)",
    },
    totalDurationDays: 115,
    stages: [
      {
        stageId: "paddy-basal",
        order: 1,
        dayStart: 0,
        dayEnd: 7,
        stageName: {
          en: "Basal / Transplanting",
          hi: "रोपाई / बेसल अवस्था",
          bn: "রোপণ ও মূল সার",
        },
        fertilizerSplit: {
          ureaKg: 4.5, // 25% of 18 kg/Bigha
          sspKg: 25.0, // 100% of 25 kg/Bigha
          mopKg: 5.0, // 50% of 10 kg/Bigha
          zincSulphateKg: 3.0,
        },
        applicationMethod: "soil-basal",
        irrigationAdvice: {
          en: "Maintain 2–3 cm shallow standing water during transplanting for uniform root establishment.",
          hi: "रोपाई के समय जड़ों के जमाव के लिए खेत में 2–3 सेमी हल्का पानी रखें।",
          bn: "চারা রোপণের সময় শিকড় বসার জন্য জমিতে ২–৩ সেমি হালকা জল রাখুন।",
        },
        agronomicNotes: {
          en: "Mix 100% SSP, 50% MOP, 25% Urea, and 3 kg/Bigha Zinc Sulphate into puddled topsoil before transplanting.",
          hi: "रोपाई से पहले 100% SSP, 50% MOP, 25% यूरिया और 3 किग्रा/बीघा जिंक सल्फेट मिट्टी में मिलाएं।",
          bn: "রোপণের আগে ১০০% SSP, ৫০% MOP, ২৫% ইউরিয়া ও ৩ কেজি/বিঘা জিঙ্ক সালফেট কাদা মাটিতে মিশিয়ে দিন।",
        },
      },
      {
        stageId: "paddy-tillering",
        order: 2,
        dayStart: 20,
        dayEnd: 28,
        stageName: {
          en: "Active Tillering",
          hi: "कल्ले फूटने की अवस्था",
          bn: "কুশি ছাড়ার স্তর",
        },
        fertilizerSplit: {
          ureaKg: 9.0, // 50% of 18 kg/Bigha
          sspKg: 0,
          mopKg: 0,
        },
        applicationMethod: "top-dress",
        irrigationAdvice: {
          en: "Drain excess water to 1–2 cm damp soil before Urea top-dressing; re-flood lightly 24 hours later.",
          hi: "यूरिया टॉप-ड्रेसिंग से पहले अतिरिक्त पानी निकालकर 1–2 सेमी नमी रखें; 24 घंटे बाद हल्की सिंचाई करें।",
          bn: "ইউরিয়া দেওয়ার আগে বাড়তি জল বের করে ১–২ সেমি ভিজা মাটি রাখুন; ২৪ ঘণ্টা পর হালকা জল দিন।",
        },
        agronomicNotes: {
          en: "Apply 50% Urea top-dressing after first hand-weeding for maximum productive tillers.",
          hi: "अधिकतम कल्लों के लिए पहली निराई के बाद 50% यूरिया की टॉप-ड्रेसिंग करें।",
          bn: "বেশি কুশির জন্য প্রথম নিড়ানির পর ৫০% ইউরিয়া উপরি-প্রয়োগ করুন।",
        },
      },
      {
        stageId: "paddy-panicle",
        order: 3,
        dayStart: 42,
        dayEnd: 52,
        stageName: {
          en: "Panicle Initiation",
          hi: "बाली बनने की अवस्था",
          bn: "থোড় আসার স্তর",
        },
        fertilizerSplit: {
          ureaKg: 4.5, // 25% of 18 kg/Bigha
          sspKg: 0,
          mopKg: 5.0, // 50% of 10 kg/Bigha
        },
        applicationMethod: "top-dress",
        irrigationAdvice: {
          en: "Keep consistent 3–5 cm water depth through booting to prevent panicle sterility.",
          hi: "बाली की भराई के लिए खेत में 3–5 सेमी पानी बनाए रखें।",
          bn: "থোড় ও শীষ সুস্থ রাখতে জমিতে ৩–৫ সেমি জল ধরে রাখুন।",
        },
        agronomicNotes: {
          en: "Apply final 25% Urea + remaining 50% MOP to boost grain count and stem strength.",
          hi: "दाने बढ़ाने और तना मजबूत करने के लिए अंतिम 25% यूरिया + शेष 50% MOP दें।",
          bn: "দানা পুষ্ট করতে ও গাছ শক্ত রাখতে শেষ ২৫% ইউরিয়া ও বাকি ৫০% MOP দিন।",
        },
      },
      {
        stageId: "paddy-flowering",
        order: 4,
        dayStart: 65,
        dayEnd: 85,
        stageName: {
          en: "Flowering & Grain Filling",
          hi: "फूल व दाना भराव अवस्था",
          bn: "ফুল ও দানা পুষ্ট হওয়ার স্তর",
        },
        fertilizerSplit: {
          ureaKg: 0,
          sspKg: 0,
          mopKg: 0,
          foliarNote: "Optional 1% Potassium Nitrate (13:0:45) foliar spray only if leaves look pale",
        },
        applicationMethod: "foliar-spray",
        irrigationAdvice: {
          en: "Keep soil moist until milk stage; drain field 10–12 days before harvest.",
          hi: "दूधिया अवस्था तक नमी रखें; कटाई से 10–12 दिन पहले पानी निकाल दें।",
          bn: "দুধ-দানা পর্যন্ত আর্দ্রতা রাখুন; কাটার ১০–১২ দিন আগে জল শুকিয়ে নিন।",
        },
        agronomicNotes: {
          en: "Do NOT apply heavy soil Nitrogen now; excess Urea attracts Blast, Sheath Blight, and BPH.",
          hi: "अब भारी यूरिया न डालें; अधिक नाइट्रोजन से झुलसा और माहू रोग बढ़ता है।",
          bn: "এই সময় ভারী ইউরিয়া দেবেন না; বাড়তি নাইট্রোজেনে ব্লাস্ট ও শোষক পোকা বাড়ে।",
        },
      },
    ],
  },

  potato: {
    cropId: "potato",
    cropName: {
      en: "Potato (Kufri Jyoti)",
      hi: "आलू (कुफरी ज्योति)",
      bn: "আলু (কুফরি জ্যোতি)",
    },
    totalDurationDays: 95,
    stages: [
      {
        stageId: "potato-basal",
        order: 1,
        dayStart: 0,
        dayEnd: 7,
        stageName: {
          en: "Furrow Planting / Basal",
          hi: "बुवाई / बेसल अवस्था",
          bn: "বপন ও মূল সার",
        },
        fertilizerSplit: {
          ureaKg: 17.5, // 50% of 35 kg/Bigha
          sspKg: 60.0, // 100% of 60 kg/Bigha
          mopKg: 30.0, // 100% of 30 kg/Bigha
          boronKg: 1.0,
        },
        applicationMethod: "soil-basal",
        irrigationAdvice: {
          en: "Apply light pre-emergence irrigation 4–5 days after planting without submerging ridges.",
          hi: "बुवाई के 4–5 दिन बाद मेड़ों के नीचे हल्की सिंचाई करें, मेड़ न डुबोएं।",
          bn: "বপনের ৪–৫ দিন পর ভেলির নিচে হালকা সেচ দিন, ভেলি ডোবাবেন না।",
        },
        agronomicNotes: {
          en: "Band-place 100% SSP, 100% MOP, 50% Urea, and 1 kg/Bigha Boron 5 cm below seed tubers.",
          hi: "बीज कंद से 5 सेमी नीचे 100% SSP, 100% MOP, 50% यूरिया और 1 किग्रा/बीघा बोरॉन डालें।",
          bn: "বীজ আলুর ৫ সেমি নিচে ১০০% SSP, ১০০% MOP, ৫০% ইউরিয়া ও ১ কেজি/বিঘা বোরন দিন।",
        },
      },
      {
        stageId: "potato-earthing",
        order: 2,
        dayStart: 25,
        dayEnd: 35,
        stageName: {
          en: "Earthing-Up & Stolonization",
          hi: "मिट्टी चढ़ाना व कंद बनना",
          bn: "মাটি ধরানো ও গুটি বসা",
        },
        fertilizerSplit: {
          ureaKg: 17.5, // 50% of 35 kg/Bigha
          sspKg: 0,
          mopKg: 0,
        },
        applicationMethod: "top-dress",
        irrigationAdvice: {
          en: "Irrigate lightly 1 day after earthing-up to settle ridge soil and activate Urea.",
          hi: "मिट्टी चढ़ाने के 1 दिन बाद हल्की सिंचाई करें ताकि यूरिया जड़ों तक पहुंचे।",
          bn: "মাটি দেওয়ার ১ দিন পর হালকা সেচ দিন যাতে সার শিকড়ে পৌঁছায়।",
        },
        agronomicNotes: {
          en: "Side-dress remaining 50% Urea along ridges and earth up immediately to prevent tuber greening.",
          hi: "मेड़ों के किनारे शेष 50% यूरिया डालकर तुरंत मिट्टी चढ़ाएं।",
          bn: "ভেলির পাশে বাকি ৫০% ইউরিয়া দিয়ে সাথে সাথে মাটি তুলে দিন।",
        },
      },
      {
        stageId: "potato-bulking",
        order: 3,
        dayStart: 45,
        dayEnd: 60,
        stageName: {
          en: "Tuber Bulking & Blight Watch",
          hi: "कंद विकास व झुलसा निगरानी",
          bn: "আলু বড় হওয়া ও ধসা নজরদারি",
        },
        fertilizerSplit: {
          ureaKg: 0,
          sspKg: 0,
          mopKg: 0,
          foliarNote: "Foliar NPK 0:0:50 (500g/Bigha) + preventive Late Blight watch in humid fog",
        },
        applicationMethod: "foliar-spray",
        irrigationAdvice: {
          en: "Maintain even ridge moisture every 8–10 days; avoid waterlogging which rots tubers.",
          hi: "हर 8–10 दिन पर हल्की सिंचाई करें; जलभराव से बचें।",
          bn: "প্রতি ৮–১০ দিন অন্তর হালকা সেচ দিন; জল জমতে দেবেন না।",
        },
        agronomicNotes: {
          en: "Zero soil Urea after day 35; monitor lower leaves daily for Late Blight in cool/humid weather.",
          hi: "35 दिन के बाद मिट्टी में यूरिया न डालें; ठंड/नमी में पछेती झुलसा की जांच करें।",
          bn: "৩৫ দিন পর মাটিতে ইউরিয়া দেবেন না; কুয়াশা ও আর্দ্রতায় নাবি ধসা পরীক্ষা করুন।",
        },
      },
      {
        stageId: "potato-maturity",
        order: 4,
        dayStart: 65,
        dayEnd: 90,
        stageName: {
          en: "Skin Curing & Harvest Prep",
          hi: "पकना व खुदाई तैयारी",
          bn: "খোসা শক্ত হওয়া ও তোলার প্রস্তুতি",
        },
        fertilizerSplit: {
          ureaKg: 0,
          sspKg: 0,
          mopKg: 0,
        },
        applicationMethod: "foliar-spray",
        irrigationAdvice: {
          en: "Withhold irrigation 10–12 days before dehaulming/harvest for firm skin set.",
          hi: "खुदाई से 10–12 दिन पहले सिंचाई बंद कर दें।",
          bn: "আলু তোলার ১০–১২ দিন আগে সেচ বন্ধ করুন।",
        },
        agronomicNotes: {
          en: "No fertilizer required. Cut haulms 7–10 days before digging for better cold-storage shelf life.",
          hi: "कोई खाद नहीं। बेहतर भंडारण के लिए खुदाई से 7–10 दिन पहले बेल काट दें।",
          bn: "কোনো সার লাগবে না। হিমঘরে রাখার জন্য তোলার ৭–১০ দিন আগে গাছ কেটে দিন।",
        },
      },
    ],
  },

  mustard: {
    cropId: "mustard",
    cropName: {
      en: "Mustard (Sarisha B-9)",
      hi: "सरसों (B-9)",
      bn: "সরিষা (বি-৯)",
    },
    totalDurationDays: 95,
    stages: [
      {
        stageId: "mustard-basal",
        order: 1,
        dayStart: 0,
        dayEnd: 7,
        stageName: {
          en: "Sowing / Basal",
          hi: "बुवाई / बेसल अवस्था",
          bn: "বপন ও মূল সার",
        },
        fertilizerSplit: {
          ureaKg: 7.5, // 50% of 15 kg/Bigha
          sspKg: 20.0, // 100% of 20 kg/Bigha
          mopKg: 8.0, // 100% of 8 kg/Bigha
          boronKg: 0.8,
        },
        applicationMethod: "soil-basal",
        irrigationAdvice: {
          en: "Sow in conserved residual paddy moisture; avoid flooding germinating seed.",
          hi: "धान के बाद बची नमी में बुवाई करें; अंकुरण के समय पानी न भरें।",
          bn: "আমন কাটার পর জমির জো অবস্থায় বুনুন; অঙ্কুরোদগমে জল জমাবেন না।",
        },
        agronomicNotes: {
          en: "SSP supplies Sulphur essential for mustard oil content. Mix 0.8 kg/Bigha Boron if soil is sandy.",
          hi: "SSP से सरसों में तेल की मात्रा बढ़ाने वाला सल्फर मिलता है।",
          bn: "SSP থেকে সরিষার তেলের পরিমাণ বাড়ানোর সালফার পাওয়া যায়।",
        },
      },
      {
        stageId: "mustard-rosette",
        order: 2,
        dayStart: 25,
        dayEnd: 32,
        stageName: {
          en: "Rosette / Pre-Flowering",
          hi: "रोसेट / कली अवस्था",
          bn: "পাতা ছড়ানো ও কুঁড়ি স্তর",
        },
        fertilizerSplit: {
          ureaKg: 7.5, // 50% of 15 kg/Bigha
          sspKg: 0,
          mopKg: 0,
        },
        applicationMethod: "top-dress",
        irrigationAdvice: {
          en: "Give first light irrigation at 25–30 DAS, then top-dress remaining Urea in moist soil.",
          hi: "25–30 दिन पर पहली हल्की सिंचाई के बाद नमी में शेष यूरिया डालें।",
          bn: "২৫–৩০ দিনে প্রথম হালকা সেচের পর ভিজা মাটিতে বাকি ইউরিয়া দিন।",
        },
        agronomicNotes: {
          en: "Thin plants to 10–12 cm spacing before top-dressing remaining 50% Urea.",
          hi: "शेष 50% यूरिया से पहले पौधों की छंटाई कर 10–12 सेमी दूरी रखें।",
          bn: "বাকি ৫০% ইউরিয়া দেওয়ার আগে ঘন চারা পাতলা করে ১০–১২ সেমি দূরত্ব রাখুন।",
        },
      },
      {
        stageId: "mustard-flowering",
        order: 3,
        dayStart: 45,
        dayEnd: 65,
        stageName: {
          en: "Flowering & Pod Set",
          hi: "फूल व फली बनने की अवस्था",
          bn: "ফুল ও শুঁটি ধরার স্তর",
        },
        fertilizerSplit: {
          ureaKg: 0,
          sspKg: 0,
          mopKg: 0,
          foliarNote: "Monitor for mustard aphid; spray only in calm evening after bee activity stops",
        },
        applicationMethod: "foliar-spray",
        irrigationAdvice: {
          en: "Give second light irrigation at pod initiation if winter rain has not occurred.",
          hi: "यदि बारिश न हो तो फली बनते समय दूसरी हल्की सिंचाई दें।",
          bn: "শীতের বৃষ্টি না হলে শুঁটি ধরার সময় দ্বিতীয় হালকা সেচ দিন।",
        },
        agronomicNotes: {
          en: "Avoid daytime spraying during flowering to protect honeybee pollinators.",
          hi: "मधुमक्खियों की सुरक्षा के लिए फूल अवस्था में दिन के समय छिड़काव न करें।",
          bn: "মৌমাছি বাঁচাতে ফুলের সময় দিনের বেলা স্প্রে করবেন না।",
        },
      },
      {
        stageId: "mustard-maturity",
        order: 4,
        dayStart: 70,
        dayEnd: 95,
        stageName: {
          en: "Siliqua Filling & Harvest",
          hi: "दाना भराव व कटाई",
          bn: "দানা পুষ্ট ও কাটার স্তর",
        },
        fertilizerSplit: {
          ureaKg: 0,
          sspKg: 0,
          mopKg: 0,
        },
        applicationMethod: "foliar-spray",
        irrigationAdvice: {
          en: "Stop irrigation once 75% pods turn golden-yellow to prevent lodging.",
          hi: "75% फलियां पीली पड़ने पर सिंचाई बंद करें।",
          bn: "৭৫% শুঁটি সোনালি-হলুদ হলে সেচ বন্ধ করুন।",
        },
        agronomicNotes: {
          en: "Harvest early morning when dew is light to minimize pod shattering.",
          hi: "फलियां चटकने से बचाने के लिए सुबह हल्की ओस में कटाई करें।",
          bn: "শুঁটি ফেটে যাওয়া রোধে ভোরবেলা হালকা শিশিরের মধ্যে ফসল কাটুন।",
        },
      },
    ],
  },

  wheat: {
    cropId: "wheat",
    cropName: {
      en: "Wheat (HD-2967)",
      hi: "गेहूँ (HD-2967)",
      bn: "গম (HD-2967)",
    },
    totalDurationDays: 115,
    stages: [
      {
        stageId: "wheat-basal",
        order: 1,
        dayStart: 0,
        dayEnd: 7,
        stageName: {
          en: "Sowing / Basal",
          hi: "बुवाई / बेसल अवस्था",
          bn: "বপন ও মূল সার",
        },
        fertilizerSplit: {
          ureaKg: 11.0, // 50% of 22 kg/Bigha
          sspKg: 25.0, // 100% of 25 kg/Bigha
          mopKg: 10.0, // 100% of 10 kg/Bigha
          zincSulphateKg: 2.0,
        },
        applicationMethod: "soil-basal",
        irrigationAdvice: {
          en: "Ensure good seed-bed moisture at sowing; avoid crusting before emergence.",
          hi: "बुवाई के समय उचित नमी रखें ताकि अंकुरण समान हो।",
          bn: "বপনের সময় মাটিতে সঠিক জো রাখুন যাতে চারা সমানভাবে বেরোয়।",
        },
        agronomicNotes: {
          en: "Apply 50% Urea + 100% SSP + 100% MOP + 2 kg/Bigha Zinc Sulphate at sowing.",
          hi: "बुवाई पर 50% यूरिया + 100% SSP + 100% MOP + 2 किग्रा/बीघा जिंक सल्फेट दें।",
          bn: "বপনের সময় ৫০% ইউরিয়া + ১০০% SSP + ১০০% MOP + ২ কেজি/বিঘা জিঙ্ক সালফেট দিন।",
        },
      },
      {
        stageId: "wheat-cri",
        order: 2,
        dayStart: 20,
        dayEnd: 26,
        stageName: {
          en: "Crown Root Initiation (CRI)",
          hi: "ताज जड़ अवस्था (CRI)",
          bn: "মুকুট শিকড় স্তর (CRI)",
        },
        fertilizerSplit: {
          ureaKg: 11.0, // 50% of 22 kg/Bigha
          sspKg: 0,
          mopKg: 0,
        },
        applicationMethod: "top-dress",
        irrigationAdvice: {
          en: "CRI (21 DAS) is the most critical irrigation stage; irrigate first, then top-dress Urea.",
          hi: "CRI (21 दिन) सबसे महत्वपूर्ण सिंचाई है; पहले सिंचाई करें फिर यूरिया डालें।",
          bn: "২১ দিনের CRI সেচ সবচেয়ে জরুরি; আগে হালকা সেচ দিয়ে তারপর ইউরিয়া দিন।",
        },
        agronomicNotes: {
          en: "Top-dress remaining 50% Urea right after CRI irrigation so roots absorb Nitrogen cleanly.",
          hi: "CRI सिंचाई के तुरंत बाद शेष 50% यूरिया की टॉप-ड्रेसिंग करें।",
          bn: "CRI সেচের পরপরই বাকি ৫০% ইউরিয়া উপরি-প্রয়োগ করুন।",
        },
      },
      {
        stageId: "wheat-booting",
        order: 3,
        dayStart: 40,
        dayEnd: 60,
        stageName: {
          en: "Jointing & Booting",
          hi: "गांठ व बाली बनना",
          bn: "গিঁট ও শীষ আসার স্তর",
        },
        fertilizerSplit: {
          ureaKg: 0,
          sspKg: 0,
          mopKg: 0,
          foliarNote: "Watch for Yellow/Brown Rust in humid mornings; no soil Urea needed",
        },
        applicationMethod: "foliar-spray",
        irrigationAdvice: {
          en: "Irrigate at late jointing (45 DAS) and flowering (65 DAS) on light soils.",
          hi: "हल्की मिट्टी में 45 व 65 दिन पर सिंचाई करें।",
          bn: "বেলে-দোআঁশ মাটিতে ৪৫ ও ৬৫ দিনে হালকা সেচ দিন।",
        },
        agronomicNotes: {
          en: "Avoid late Nitrogen; excess vegetative growth causes lodging under spring winds.",
          hi: "देर से यूरिया न डालें वरना हवा में फसल गिर सकती है।",
          bn: "দেরিতে ইউরিয়া দিলে ঝোড়ো হাওয়ায় গম গাছ হেলে পড়তে পারে।",
        },
      },
      {
        stageId: "wheat-grain",
        order: 4,
        dayStart: 70,
        dayEnd: 105,
        stageName: {
          en: "Milking & Grain Filling",
          hi: "दूधिया व दाना भराव",
          bn: "দানা পুষ্ট হওয়ার স্তর",
        },
        fertilizerSplit: {
          ureaKg: 0,
          sspKg: 0,
          mopKg: 0,
        },
        applicationMethod: "foliar-spray",
        irrigationAdvice: {
          en: "Irrigate only on calm days at milk stage to prevent lodging; stop at hard dough.",
          hi: "हवा शांत होने पर दूधिया अवस्था में अंतिम सिंचाई करें।",
          bn: "বাতাস শান্ত থাকলে দানা দুধ অবস্থায় শেষ হালকা সেচ দিন।",
        },
        agronomicNotes: {
          en: "Check for heat stress above 34°C during grain filling; light sprinkler/mist helps if available.",
          hi: "दाना भरते समय 34°C से ऊपर गर्मी में हल्की नमी बनाए रखें।",
          bn: "দানা ভরার সময় ৩৪°C এর বেশি গরমে হালকা আর্দ্রতা বজায় রাখুন।",
        },
      },
    ],
  },

  jute: {
    cropId: "jute",
    cropName: {
      en: "Jute (JRO-524)",
      hi: "जूट / पटसन (JRO-524)",
      bn: "পাট (JRO-524)",
    },
    totalDurationDays: 120,
    stages: [
      {
        stageId: "jute-basal",
        order: 1,
        dayStart: 0,
        dayEnd: 7,
        stageName: {
          en: "Sowing / Basal",
          hi: "बुवाई / बेसल अवस्था",
          bn: "বপন ও মূল সার",
        },
        fertilizerSplit: {
          ureaKg: 4.6, // ~33% of 14 kg/Bigha
          sspKg: 15.0, // 100% of 15 kg/Bigha
          mopKg: 8.0, // 100% of 8 kg/Bigha
        },
        applicationMethod: "soil-basal",
        irrigationAdvice: {
          en: "Pre-monsoon moisture is ideal; ensure proper drainage channels to avoid seedling damping-off.",
          hi: "प्री-मानसून नमी उपयुक्त है; जल निकासी नालियां साफ रखें।",
          bn: "বর্ষা-পূর্ব আর্দ্রতা উপযুক্ত; চারা পচা রোধে নিকাশি নালা পরিষ্কার রাখুন।",
        },
        agronomicNotes: {
          en: "Apply 100% SSP, 100% MOP, and 1/3 Urea at final land preparation.",
          hi: "अंतिम जुताई पर 100% SSP, 100% MOP और 1/3 यूरिया मिलाएं।",
          bn: "শেষ চাষে ১০০% SSP, ১০০% MOP ও ১/৩ ভাগ ইউরিয়া মাটিতে মিশিয়ে দিন।",
        },
      },
      {
        stageId: "jute-weeding",
        order: 2,
        dayStart: 22,
        dayEnd: 30,
        stageName: {
          en: "First Weeding & Thinning",
          hi: "पहली निराई व छंटाई",
          bn: "প্রথম নিড়ানি ও পাতলাকরণ",
        },
        fertilizerSplit: {
          ureaKg: 4.7, // ~33.5% of 14 kg/Bigha
          sspKg: 0,
          mopKg: 0,
        },
        applicationMethod: "top-dress",
        irrigationAdvice: {
          en: "Top-dress Urea into moist soil after weeding; avoid applying before heavy nor'wester rain.",
          hi: "निराई के बाद हल्की नमी में यूरिया दें; तेज बारिश से पहले न डालें।",
          bn: "নিড়ানির পর ভিজা মাটিতে ইউরিয়া দিন; কালবৈশাখী ভারী বৃষ্টির আগে দেবেন না।",
        },
        agronomicNotes: {
          en: "Thin stand to 6–7 cm plant spacing and apply second split of Urea.",
          hi: "पौधों के बीच 6–7 सेमी दूरी रखकर यूरिया की दूसरी किस्त दें।",
          bn: "গাছের দূরত্ব ৬–৭ সেমি রেখে দ্বিতীয় কিস্তির ইউরিয়া প্রয়োগ করুন।",
        },
      },
      {
        stageId: "jute-grand",
        order: 3,
        dayStart: 42,
        dayEnd: 50,
        stageName: {
          en: "Grand Growth Phase",
          hi: "तेज बढ़वार अवस्था",
          bn: "দ্রুত বৃদ্ধি স্তর",
        },
        fertilizerSplit: {
          ureaKg: 4.7, // ~33.5% of 14 kg/Bigha
          sspKg: 0,
          mopKg: 0,
        },
        applicationMethod: "top-dress",
        irrigationAdvice: {
          en: "Maintain good field drainage during active monsoon showers.",
          hi: "मानसून की बारिश में खेत से अतिरिक्त पानी की निकासी रखें।",
          bn: "বর্ষার সময় জমিতে অতিরিক্ত জল জমতে দেবেন না।",
        },
        agronomicNotes: {
          en: "Apply final 1/3 Urea split to maximize tall, straight fiber length; scout for Bihar Hairy Caterpillar.",
          hi: "लंबे रेशे के लिए अंतिम 1/3 यूरिया दें और कीट निगरानी रखें।",
          bn: "লম্বা আঁশের জন্য শেষ ১/৩ ভাগ ইউরিয়া দিন এবং বিছা পোকার নজর রাখুন।",
        },
      },
      {
        stageId: "jute-maturity",
        order: 4,
        dayStart: 65,
        dayEnd: 110,
        stageName: {
          en: "Fiber Maturity & Retting Prep",
          hi: "रेशा परिपक्वता व सड़न तैयारी",
          bn: "আঁশ পরিপক্বতা ও জাগ দেওয়ার প্রস্তুতি",
        },
        fertilizerSplit: {
          ureaKg: 0,
          sspKg: 0,
          mopKg: 0,
        },
        applicationMethod: "foliar-spray",
        irrigationAdvice: {
          en: "No irrigation required under monsoon; prepare clean slow-flowing retting pond.",
          hi: "मानसून में सिंचाई की जरूरत नहीं; साफ पानी में रेटिंग की तैयारी करें।",
          bn: "বর্ষায় সেচের প্রয়োজন নেই; পরিষ্কার জলে পাট পচানোর ব্যবস্থা করুন।",
        },
        agronomicNotes: {
          en: "Stop all Nitrogen; harvest at small-pod stage (110–120 DAS) for best golden fiber grade.",
          hi: "यूरिया बंद करें; सर्वोत्तम रेशे के लिए 110–120 दिन पर कटाई करें।",
          bn: "সব ইউরিয়া বন্ধ করুন; সেরা সোনালি আঁশের জন্য ১১০–১২০ দিনে কাটুন।",
        },
      },
    ],
  },
};

export function getCropSchedule(cropId: CropId): CropScheduleProfile {
  return CROP_SCHEDULES[cropId] ?? CROP_SCHEDULES.paddy;
}
