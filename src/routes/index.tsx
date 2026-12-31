import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  Bot,
  Landmark,
  Loader2,
  MessageCircleHeart,
  Mic,
  Search,
  Sparkles,
  Square,
  Upload,
  UploadCloud,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { ResultCard } from "@/components/result-card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  DEMO_SAMPLES,
  MAX_TEXT_LENGTH,
  levelFromScore,
  type DemoSample,
  type Scan,
  type Source,
  type Verdict,
} from "@/lib/analysis";
import { analyzeAudio, analyzeText } from "@/lib/analysis.functions";
import { MAX_CLIP_SECONDS, prepareClip } from "@/lib/audio";
import { LEVEL_STYLE } from "@/components/level-style";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "صَدى أمان" },
      {
        name: "description",
        content:
          "ارفع رسالة صوتية أو سجّلها أو الصق نصها، وصَدى أمان يوضح لك علامات الاحتيال فيها ولماذا.",
      },
      { property: "og:title", content: "صَدى أمان" },
      {
        property: "og:description",
        content: "تحليل فوري للرسائل الصوتية والنصية مع شرح واضح للسبب وخطوات طوارئ للعيلة.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "manifest", href: "/manifest.webmanifest" }],
  }),
  component: CheckPage,
});

const MAX_RECORD_SECONDS = 60;

const STEPS = [
  { icon: UploadCloud, title: "ارفع أو سجّل", text: "رسالة صوتية أو نص وصلك" },
  { icon: Search, title: "نحلل فورًا", text: "نفحص الكلام وطبيعة الصوت" },
  { icon: Sparkles, title: "نوضحلك السبب", text: "نتيجة واضحة وخطوات آمنة" },
];

const SAMPLE_ICON: Record<string, typeof Mic> = {
  bank: Landmark,
  family: MessageCircleHeart,
  clone: Bot,
};

type Job = { kind: "text"; text: string } | { kind: "audio"; wavBase64: string; source: Source };

function formatClock(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

const AUDIENCES = {
  senior: {
    label: "👵 أنا كبير في السن",
    tips: ["«موظف البنك» بيطلب الكود", "«ابنك» من رقم جديد وعايز فلوس", "جايزة محتاجة «رسوم» الأول"],
  },
  youth: {
    label: "🧑 أنا من الشباب",
    tips: ["«حسابك هيتقفل» ولينك تسجيل دخول", "شحن ألعاب أو هدايا مجانية", "شغل من البيت برسوم تقديم"],
  },
};

function AudiencePicker() {
  const [audience, setAudience] = useState<keyof typeof AUDIENCES>("senior");
  const pick = (key: keyof typeof AUDIENCES) => {
    setAudience(key);
    try {
      localStorage.setItem("audience", key);
    } catch {
      // التخزين مقفول
    }
  };
  return (
    <section className="card-surface grid gap-4 p-5">
      <h2 className="text-center text-xl font-extrabold">إنت مين؟</h2>
      <div className="grid grid-cols-2 gap-3">
        {(Object.keys(AUDIENCES) as (keyof typeof AUDIENCES)[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={audience === key}
            onClick={() => pick(key)}
            className={cn(
              "cursor-pointer rounded-2xl border-2 p-4 text-lg font-extrabold",
              audience === key && "bg-primary text-primary-foreground",
            )}
          >
            {AUDIENCES[key].label}
          </button>
        ))}
      </div>
      <p className="font-bold">أشهر الفخاخ اللي ممكن تقابلك:</p>
      <ul className="list-disc space-y-1 pr-5 leading-7 text-muted-foreground">
        {AUDIENCES[audience].tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
      <div className="grid gap-3 sm:grid-cols-2">
        <Link to="/train" className="rounded-2xl bg-brand-soft p-4 text-center text-lg font-extrabold text-brand">
          🎯 اختبر نفسك
        </Link>
        <Link to="/guard" className="rounded-2xl bg-brand-soft p-4 text-center text-lg font-extrabold text-brand">
          🛡️ حارس المكالمة
        </Link>
        <Link to="/lab" className="rounded-2xl bg-brand-soft p-4 text-center text-lg font-extrabold text-brand sm:col-span-2">
          🧪 معمل الدومينات
        </Link>
      </div>
    </section>
  );
}

function CheckPage() {
  const analyzeTextFn = useServerFn(analyzeText);
  const analyzeAudioFn = useServerFn(analyzeAudio);

  const [result, setResult] = useState<Scan | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [text, setText] = useState("");
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const fileInput = useRef<HTMLInputElement>(null);
  const toolsRef = useRef<HTMLElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const ticker = useRef<number | null>(null);
  const demoTimer = useRef<number | null>(null);

  const showResult = (verdict: Verdict, source: Source, demo: boolean) => {
    setResult({ ...verdict, id: crypto.randomUUID(), source, demo, createdAt: Date.now() });
  };

  const analysis = useMutation({
    mutationFn: async (job: Job) => {
      const outcome =
        job.kind === "text"
          ? await analyzeTextFn({ data: { text: job.text } })
          : await analyzeAudioFn({ data: { wavBase64: job.wavBase64 } });
      return { outcome, source: job.kind === "text" ? ("text" as const) : job.source };
    },
    onSuccess: ({ outcome, source }) => {
      if (outcome.ok) showResult(outcome.verdict, source, false);
      else toast.error(outcome.error);
    },
    onError: () => toast.error("تعذّر الاتصال بخدمة التحليل. تأكد من الإنترنت وحاول مرة أخرى."),
  });

  const busy = preparing || analysis.isPending;

  useEffect(() => {
    if (busy || result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [busy, result]);

  useEffect(
    () => () => {
      if (ticker.current) window.clearInterval(ticker.current);
      if (demoTimer.current) window.clearTimeout(demoTimer.current);
      if (recorder.current?.state === "recording") recorder.current.stop();
    },
    [],
  );

  const analyzeClip = async (blob: Blob, source: Source) => {
    if (blob.size < 1024) {
      toast.error("المقطع قصير جدًا. سجّل أو ارفع رسالة أطول.");
      return;
    }
    setResult(null);
    setPreparing(true);
    try {
      const clip = await prepareClip(blob);
      if (clip.seconds < 1) {
        toast.error("المقطع قصير جدًا. سجّل أو ارفع رسالة أطول.");
        return;
      }
      if (clip.truncated) {
        toast.info(`المقطع طويل، سنحلل أول ${MAX_CLIP_SECONDS / 60} دقيقة منه فقط.`);
      }
      analysis.mutate({ kind: "audio", wavBase64: clip.wavBase64, source });
    } catch {
      toast.error("تعذّر قراءة الملف الصوتي. جرّب ملفًا آخر أو سجّل بالميكروفون.");
    } finally {
      setPreparing(false);
    }
  };

  const stopRecording = () => {
    if (ticker.current) window.clearInterval(ticker.current);
    ticker.current = null;
    if (recorder.current?.state === "recording") recorder.current.stop();
    setRecording(false);
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      toast.error("المتصفح لا يدعم التسجيل. ارفع ملفًا صوتيًا بدلًا من ذلك.");
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      toast.error("لم نتمكن من الوصول للميكروفون. اسمح باستخدامه من إعدادات المتصفح.");
      return;
    }
    const chunks: Blob[] = [];
    const rec = new MediaRecorder(stream);
    rec.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    rec.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      void analyzeClip(new Blob(chunks, { type: rec.mimeType }), "live");
    };
    recorder.current = rec;
    rec.start();
    setElapsed(0);
    setRecording(true);
    const startedAt = Date.now();
    ticker.current = window.setInterval(() => {
      const seconds = Math.floor((Date.now() - startedAt) / 1000);
      setElapsed(seconds);
      if (seconds >= MAX_RECORD_SECONDS) stopRecording();
    }, 250);
  };

  const runSample = (sample: DemoSample) => {
    setResult(null);
    setPreparing(true);
    demoTimer.current = window.setTimeout(() => {
      setPreparing(false);
      showResult(sample.verdict, "file", true);
    }, 900);
  };

  const submitText = () => {
    const value = text.trim();
    if (value.length < 8) {
      toast.error("اكتب أو الصق نص الرسالة أولًا.");
      return;
    }
    setResult(null);
    analysis.mutate({ kind: "text", text: value });
  };

  return (
    <div className="grid gap-5">
      <h1 className="sr-only">فحص رسالة</h1>

      <section className="rounded-3xl bg-primary p-8 text-center text-primary-foreground">
        <h2 className="text-3xl font-extrabold">صَدى أمان</h2>
        <p className="mt-3 text-lg leading-8">
          وصلتك رسالة أو مكالمة مش مطمّن لها؟ افحصها هنا قبل ما ترد أو تحوّل فلوس.
        </p>
        <button
          type="button"
          onClick={() => toolsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
          className="mt-5 cursor-pointer rounded-2xl bg-background px-8 py-3 text-lg font-extrabold text-foreground"
        >
          ابدأ الفحص
        </button>
      </section>

      <AudiencePicker />

      <section className="card-surface p-5">
        <ol className="grid grid-cols-3 gap-2">
          {STEPS.map((step, index) => (
            <li key={step.title} className="relative flex flex-col items-center gap-2 text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand">
                <step.icon className="size-6" aria-hidden="true" />
              </span>
              <span className="text-sm leading-tight font-bold">{step.title}</span>
              <span className="hidden text-xs leading-snug text-muted-foreground sm:block">
                {step.text}
              </span>
              {index < STEPS.length - 1 ? (
                <ArrowLeft
                  className="absolute top-4 -left-3 size-4 text-muted-foreground"
                  aria-hidden="true"
                />
              ) : null}
            </li>
          ))}
        </ol>
      </section>

      <section className="card-surface p-6">
        <h2 className="text-xl font-extrabold">خلي بالك</h2>
        <ul className="mt-3 list-disc space-y-2 pr-5 leading-7 text-muted-foreground">
          <li>عمرنا ما هنطلب منك كلمة سر البنك أو كود التفعيل أو فلوس.</li>
          <li>النتيجة تقدير وممكن تغلط. لو شاكك، كلّم حد من عيلتك أو البنك.</li>
          <li>امسح الأكواد وأرقام الحسابات قبل ما تلصق الرسالة.</li>
          <li>المحتوى بيتبعت لخدمات ذكاء اصطناعي وبحث وفحص لينكات من جوجل.</li>
        </ul>
      </section>

      <section ref={toolsRef} aria-label="طرق الفحص" className="grid grid-cols-2 gap-3">
        <input
          ref={fileInput}
          type="file"
          accept="audio/*,video/mp4,.ogg,.opus,.m4a,.mp3,.wav,.aac,.amr"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void analyzeClip(file, "file");
          }}
        />
        <button
          type="button"
          disabled={busy || recording}
          onClick={() => fileInput.current?.click()}
          className="card-surface flex cursor-pointer flex-col items-center gap-3 p-5 text-center transition hover:-translate-y-0.5 hover:shadow-lift disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="grid size-16 place-items-center rounded-full bg-primary text-primary-foreground">
            <Upload className="size-7" aria-hidden="true" />
          </span>
          <span className="text-base leading-tight font-extrabold">رفع ملف صوتي</span>
          <span className="text-xs leading-snug text-muted-foreground">
            رسالة واتساب أو تسجيل محفوظ
          </span>
        </button>

        <button
          type="button"
          disabled={busy}
          aria-pressed={recording}
          onClick={() => (recording ? stopRecording() : void startRecording())}
          className={cn(
            "card-surface flex cursor-pointer flex-col items-center gap-3 p-5 text-center transition hover:-translate-y-0.5 hover:shadow-lift disabled:cursor-not-allowed disabled:opacity-60",
            recording && "border-danger/50 bg-danger-soft",
          )}
        >
          <span
            className={cn(
              "grid size-16 place-items-center rounded-full",
              recording
                ? "animate-mic-pulse bg-danger text-destructive-foreground"
                : "bg-brand text-primary-foreground",
            )}
          >
            {recording ? (
              <Square className="size-6 fill-current" aria-hidden="true" />
            ) : (
              <Mic className="size-7" aria-hidden="true" />
            )}
          </span>
          <span className="text-base leading-tight font-extrabold">
            {recording ? "إيقاف وتحليل" : "تسجيل بالميكروفون"}
          </span>
          <span className="text-xs leading-snug text-muted-foreground" aria-live="polite">
            {recording ? (
              <span className="font-bold text-danger-ink tabular-nums">
                جارٍ التسجيل {formatClock(elapsed)}
              </span>
            ) : (
              "شغّل الرسالة بجانب الهاتف"
            )}
          </span>
        </button>
      </section>

      <div ref={resultRef} className="scroll-mt-28 empty:hidden" aria-live="polite">
        {busy ? (
          <div className="card-surface flex flex-col items-center gap-3 p-8 text-center">
            <Loader2 className="size-10 animate-spin text-brand" aria-hidden="true" />
            <p className="text-lg font-extrabold">جارٍ التحليل…</p>
            <p className="text-sm text-muted-foreground">نسمع الرسالة ونراجع علامات الاحتيال.</p>
          </div>
        ) : result ? (
          <ResultCard scan={result} />
        ) : null}
      </div>

      <section aria-labelledby="samples-title">
        <h2 id="samples-title" className="mb-3 text-lg font-extrabold">
          جرّب عينة جاهزة
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {DEMO_SAMPLES.map((sample, index) => {
            const Icon = SAMPLE_ICON[sample.key] ?? Mic;
            const level = levelFromScore(sample.verdict.score);
            return (
              <button
                key={sample.key}
                type="button"
                disabled={busy || recording}
                onClick={() => runSample(sample)}
                className="card-surface grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-center gap-3 p-4 text-start transition hover:-translate-y-0.5 hover:shadow-lift disabled:cursor-not-allowed disabled:opacity-60 sm:grid-cols-1"
              >
                <span
                  className={cn(
                    "grid size-12 place-items-center rounded-2xl",
                    LEVEL_STYLE[level].soft,
                    LEVEL_STYLE[level].ink,
                  )}
                >
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-muted-foreground">
                    عينة {index + 1}
                  </span>
                  <span className="block leading-snug font-extrabold">{sample.title}</span>
                  <span className="block text-sm leading-snug text-muted-foreground">
                    {sample.blurb}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="text-title" className="card-surface p-5">
        <h2 id="text-title" className="text-lg font-extrabold">
          الصق نص الرسالة
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          رسالة نصية، محادثة واتساب، أو ما قاله المتصل كما تتذكره.
        </p>
        <Textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={MAX_TEXT_LENGTH}
          aria-labelledby="text-title"
          placeholder="مثال: عميلنا العزيز، تم إيقاف بطاقتك. أرسل كود التفعيل لإعادة تشغيلها…"
          className="mt-3 field-sizing-content max-h-80 min-h-28 rounded-xl bg-background p-3 text-base leading-relaxed"
        />
        <Button
          onClick={submitText}
          disabled={busy || recording}
          className="tap mt-3 h-auto w-full rounded-xl px-4 py-3 text-lg font-extrabold [&_svg]:size-5"
        >
          <Search aria-hidden="true" />
          حلل النص الآن
        </Button>
      </section>
    </div>
  );
}
