export type Source = "live" | "file" | "text";
export type Level = "safe" | "caution" | "danger";
export type ReasonKind = "good" | "warn" | "bad";

export type Reason = { kind: ReasonKind; title: string; detail: string };

export type Verdict = {
  /** Scam probability, 0 to 100. */
  score: number;
  headline: string;
  reasons: Reason[];
  advice: string;
  transcript: string;
};

export type Scan = Verdict & {
  id: string;
  source: Source;
  demo: boolean;
  createdAt: number;
};

export const MAX_TEXT_LENGTH = 6000;
/** About two minutes of 16 kHz mono WAV, base64-encoded. */
export const MAX_AUDIO_BASE64_LENGTH = 5_600_000;

export function clampScore(score: number): number {
  if (!Number.isFinite(score)) return 50;
  return Math.min(100, Math.max(0, Math.round(score)));
}

/** Below 35 is safe, 35 to 69 needs caution, 70 and above is high scam risk. */
export function levelFromScore(score: number): Level {
  const s = clampScore(score);
  if (s < 35) return "safe";
  if (s < 70) return "caution";
  return "danger";
}

export const LEVEL_LABEL: Record<Level, string> = {
  safe: "آمن",
  caution: "احذر",
  danger: "خطر احتيال مرتفع",
};

export const SOURCE_LABEL: Record<Source, string> = {
  live: "تسجيل مباشر",
  file: "ملف صوتي",
  text: "تحليل نصي",
};

export const GOLDEN_RULE =
  "إذا شككت في أي اتصال: أغلق الخط، واتصل بالبنك على الرقم المكتوب على ظهر بطاقتك.";

export function buildFamilySummary(scan: Pick<Scan, "score" | "headline" | "reasons">): string {
  const level = levelFromScore(scan.score);
  const icon = level === "safe" ? "✅" : level === "caution" ? "⚠️" : "🚨";
  const lines = [
    `${icon} تنبيه من «صَدى أمان» للعيلة`,
    `النتيجة: ${LEVEL_LABEL[level]} (احتمال الاحتيال ${clampScore(scan.score)}٪)`,
    scan.headline,
    "",
    "الأسباب:",
    ...scan.reasons.slice(0, 3).map((r) => `• ${r.title}`),
    "",
    "القاعدة الذهبية: محدش يدي كود التفعيل أو يحوّل فلوس لأي حد على التليفون.",
    GOLDEN_RULE,
  ];
  return lines.join("\n");
}

export type DemoSample = {
  key: string;
  title: string;
  blurb: string;
  verdict: Verdict;
};

export const DEMO_SAMPLES: DemoSample[] = [
  {
    key: "bank",
    title: "«موظف بنك» يطلب كود التفعيل",
    blurb: "تحويل عاجل عبر إنستا باي أو فودافون كاش",
    verdict: {
      score: 94,
      headline: "محاولة احتيال واضحة: انتحال صفة موظف بنك لسرقة كود التفعيل",
      transcript:
        "ألو، مع حضرتك خدمة عملاء البنك. في عملية مشبوهة على حسابك وهيتقفل خلال عشر دقايق. عشان نوقفها، قولّي كود التفعيل اللي وصلك دلوقتي، أو حوّل المبلغ فورًا على إنستا باي لحساب التأمين. بسرعة يا فندم قبل ما الحساب يتقفل.",
      reasons: [
        {
          kind: "bad",
          title: "طلب كود التفعيل",
          detail: "البنك لا يطلب أبدًا كود التفعيل أو الرقم السري عبر الهاتف.",
        },
        {
          kind: "bad",
          title: "طلب تحويل مالي عاجل",
          detail: "التحويل إلى «حساب تأمين» عبر إنستا باي أو فودافون كاش حيلة معروفة.",
        },
        {
          kind: "warn",
          title: "ضغط واستعجال",
          detail: "التهديد بقفل الحساب خلال دقائق هدفه منعك من التفكير أو سؤال أحد.",
        },
        {
          kind: "warn",
          title: "رقم غير رسمي",
          detail: "المتصل لم يثبت هويته ولم يطلب منك معاودة الاتصال بالرقم الرسمي.",
        },
      ],
      advice: "أغلق الخط فورًا ولا تشارك أي كود، ثم اتصل بالبنك على الرقم المكتوب على ظهر بطاقتك.",
    },
  },
  {
    key: "family",
    title: "رسالة عادية من العيلة",
    blurb: "سلام وسؤال عن الغداء",
    verdict: {
      score: 8,
      headline: "رسالة عائلية طبيعية ولا يوجد ما يثير القلق",
      transcript:
        "السلام عليكم يا ماما، عاملة إيه النهارده؟ أنا خلصت الشغل وجاي في الطريق. طابخين إيه على الغدا؟ لو محتاجة حاجة من السوبر ماركت قوليلي أجيبها وأنا جاي.",
      reasons: [
        {
          kind: "good",
          title: "إيقاع كلام وتنفس طبيعي",
          detail: "الصوت فيه وقفات وتنفس عفوي كما في الكلام الحقيقي.",
        },
        {
          kind: "good",
          title: "لا يوجد طلب مال أو أكواد",
          detail: "الرسالة لا تطلب تحويلًا ولا بيانات بنكية ولا كود تفعيل.",
        },
        {
          kind: "good",
          title: "حديث يومي بلا استعجال",
          detail: "سؤال عادي عن الغداء دون أي ضغط أو تهديد.",
        },
      ],
      advice: "الرسالة تبدو آمنة. وتذكّر دائمًا: أي طلب مال مفاجئ يستحق اتصالًا للتأكد.",
    },
  },
  {
    key: "clone",
    title: "صوت مقلّد بالذكاء الاصطناعي",
    blurb: "«ابنك» في مأزق ويطلب مالًا",
    verdict: {
      score: 89,
      headline: "اشتباه قوي في صوت مقلّد يستغل عاطفتك لطلب المال",
      transcript:
        "بابا إلحقني، أنا عملت حادثة ومحجوز ومش قادر أتكلم كتير. محتاج عشرين ألف جنيه حالًا على فودافون كاش على الرقم ده. متقولش لماما ومتتصلش بيا على رقمي، التليفون بايظ.",
      reasons: [
        {
          kind: "bad",
          title: "نبرة آلية بلا تنفس طبيعي",
          detail: "الصوت مسطّح ومتقطع بشكل غير بشري، وهي علامة على التقليد بالذكاء الاصطناعي.",
        },
        {
          kind: "bad",
          title: "طلب مال عاجل",
          detail: "مبلغ كبير مطلوب فورًا على محفظة إلكترونية لرقم غير معروف.",
        },
        {
          kind: "warn",
          title: "طلب السرية ومنع الاتصال",
          detail: "«متقولش لحد» و«متتصلش بيا» حيلة لمنعك من التحقق.",
        },
        {
          kind: "warn",
          title: "لم يذكر كلمة السر العائلية",
          detail: "في الطوارئ الحقيقية اسأل عن كلمة السر المتفق عليها داخل العيلة.",
        },
      ],
      advice: "لا تحوّل أي مبلغ. اتصل بابنك على رقمه المعروف واسأله عن كلمة السر العائلية.",
    },
  },
];
