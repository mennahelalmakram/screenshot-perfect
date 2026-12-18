import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Copy,
  FileAudio,
  KeyRound,
  Mic,
  Phone,
  PhoneCall,
  ShieldAlert,
  Type,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { LEVEL_STYLE, REASON_STYLE } from "@/components/level-style";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  LEVEL_LABEL,
  SOURCE_LABEL,
  buildFamilySummary,
  levelFromScore,
  type ReasonKind,
  type Scan,
  type Source,
} from "@/lib/analysis";
import { useContacts, useHistory, useSafeWord } from "@/lib/storage";
import { cn } from "@/lib/utils";

const SOURCE_ICON: Record<Source, typeof Mic> = { live: Mic, file: FileAudio, text: Type };
const REASON_ICON: Record<ReasonKind, typeof Mic> = {
  good: CheckCircle2,
  warn: AlertTriangle,
  bad: ShieldAlert,
};

export async function copyFamilySummary(scan: Scan) {
  try {
    await navigator.clipboard.writeText(buildFamilySummary(scan));
    toast.success("تم نسخ ملخص التوعية", { description: "الصقه الآن في جروب العيلة على واتساب." });
  } catch {
    toast.error("تعذّر النسخ. انسخ النص يدويًا من بطاقة النتيجة.");
  }
}

export function ScoreGauge({ score, className }: { score: number; className?: string }) {
  const level = levelFromScore(score);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(score));
    return () => cancelAnimationFrame(frame);
  }, [score]);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  return (
    <div
      role="img"
      aria-label={`احتمال الاحتيال ${score}٪ — ${LEVEL_LABEL[level]}`}
      className={cn("relative size-40 shrink-0", className)}
    >
      <svg viewBox="0 0 120 120" className="size-full -rotate-90">
        <circle cx="60" cy="60" r={radius} fill="none" strokeWidth="10" className="stroke-muted" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - shown / 100)}
          className={cn("transition-[stroke-dashoffset] duration-1000 ease-out", LEVEL_STYLE[level].stroke)}
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className={cn("text-4xl leading-none font-extrabold", LEVEL_STYLE[level].ink)}>
          {score}٪
        </span>
        <span className="mt-1 text-xs font-medium text-muted-foreground">احتمال الاحتيال</span>
      </div>
    </div>
  );
}

export function LevelPill({ score, className }: { score: number; className?: string }) {
  const level = levelFromScore(score);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-bold",
        LEVEL_STYLE[level].pill,
        className,
      )}
    >
      <span className={cn("size-2 rounded-full", LEVEL_STYLE[level].dot)} aria-hidden="true" />
      {LEVEL_LABEL[level]}
    </span>
  );
}

export function SourceBadge({ scan }: { scan: Pick<Scan, "source" | "demo"> }) {
  const Icon = SOURCE_ICON[scan.source];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
      <Icon className="size-3.5" aria-hidden="true" />
      {SOURCE_LABEL[scan.source]}
      {scan.demo ? <span className="font-medium text-muted-foreground">· عينة تجريبية</span> : null}
    </span>
  );
}

export function ReasonList({ scan }: { scan: Pick<Scan, "reasons"> }) {
  return (
    <ul className="grid gap-2.5">
      {scan.reasons.map((reason, index) => {
        const Icon = REASON_ICON[reason.kind];
        return (
          <li key={index} className="flex gap-3 rounded-xl border border-border bg-background p-3">
            <span
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-full",
                REASON_STYLE[reason.kind],
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-bold">{reason.title}</span>
              <span className="block text-sm leading-relaxed text-muted-foreground">
                {reason.detail}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function ContactDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [contacts] = useContacts();
  const [safeWord] = useSafeWord();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl leading-snug">اتصل بأحد أفراد العيلة الموثقين</DialogTitle>
          <DialogDescription className="leading-relaxed">
            اتصل بشخص تثق فيه قبل أي تحويل أو مشاركة بيانات.
          </DialogDescription>
        </DialogHeader>

        {contacts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-input p-5 text-center">
            <p className="text-sm leading-relaxed text-muted-foreground">
              لم تُضف جهات اتصال موثقة بعد. أضف أرقام أولادك أو أقاربك لتصل إليهم بضغطة واحدة.
            </p>
            <Button asChild className="tap mt-4 rounded-xl px-6 text-base font-bold">
              <Link to="/family">إضافة جهة اتصال</Link>
            </Button>
          </div>
        ) : (
          <ul className="grid gap-2.5">
            {contacts.map((contact) => (
              <li key={contact.id}>
                <a
                  href={`tel:${contact.phone}`}
                  className="tap grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-background p-3 transition-colors hover:bg-accent"
                >
                  <span className="grid size-11 place-items-center rounded-full bg-safe-soft text-safe-ink">
                    <Phone className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-bold">{contact.name}</span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {contact.relation}
                    </span>
                  </span>
                  <span dir="ltr" className="shrink-0 text-sm font-bold tabular-nums">
                    {contact.phone}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}

        <div className="flex gap-3 rounded-xl bg-brand-soft p-3 text-sm leading-relaxed">
          <KeyRound className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
          {safeWord ? (
            <p>
              اسأل المتصل عن <strong>كلمة السر العائلية</strong>. من لا يعرفها ليس من العيلة.
            </p>
          ) : (
            <p>
              اتفقوا على <strong>كلمة سر عائلية</strong> من تبويب «العيلة والطوارئ» للتأكد من أي
              طارئ حقيقي.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ResultCard({ scan }: { scan: Scan }) {
  const [history, setHistory] = useHistory();
  const [contactOpen, setContactOpen] = useState(false);
  const level = levelFromScore(scan.score);
  const saved = history.some((item) => item.id === scan.id);

  const save = () => {
    if (saved) return;
    setHistory((prev) => [scan, ...prev]);
    toast.success("تم حفظ دليل البلاغ", { description: "تجده في تبويب «سجل التنبيهات»." });
  };

  return (
    <section aria-labelledby="result-title" className="card-surface overflow-hidden">
      <div className={cn("flex flex-col items-center gap-5 p-5 sm:flex-row sm:p-6", LEVEL_STYLE[level].soft)}>
        <ScoreGauge score={scan.score} />
        <div className="min-w-0 text-center sm:text-start">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <LevelPill score={scan.score} className="bg-card" />
            <SourceBadge scan={scan} />
          </div>
          <h2 id="result-title" className="mt-3 text-xl leading-snug font-extrabold">
            {scan.headline}
          </h2>
          <p className="mt-2 leading-relaxed text-foreground/80">{scan.advice}</p>
        </div>
      </div>

      <div className="grid gap-5 p-5 sm:p-6">
        <div>
          <h3 className="mb-3 text-lg font-extrabold">لماذا؟</h3>
          <ReasonList scan={scan} />
        </div>

        {scan.transcript ? (
          <details className="rounded-xl border border-border bg-background p-3">
            <summary className="cursor-pointer font-bold">نص الرسالة كما سمعناها</summary>
            <p className="mt-2 text-sm leading-loose text-muted-foreground">{scan.transcript}</p>
          </details>
        ) : null}

        <div className="grid gap-3">
          <Button
            onClick={() => setContactOpen(true)}
            className="tap h-auto rounded-xl px-4 py-3 text-base font-bold whitespace-normal [&_svg]:size-5"
          >
            <PhoneCall aria-hidden="true" />
            اتصل بأحد أفراد العائلة الموثقين
          </Button>
          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              variant="outline"
              onClick={save}
              disabled={saved}
              className="tap h-auto rounded-xl px-4 py-3 text-base font-bold whitespace-normal [&_svg]:size-5"
            >
              {saved ? <BookmarkCheck aria-hidden="true" /> : <BookmarkPlus aria-hidden="true" />}
              {saved ? "تم الحفظ في السجل" : "حفظ دليل البلاغ"}
            </Button>
            <Button
              variant="outline"
              onClick={() => void copyFamilySummary(scan)}
              className="tap h-auto rounded-xl px-4 py-3 text-base font-bold whitespace-normal [&_svg]:size-5"
            >
              <Copy aria-hidden="true" />
              نسخ ملخص التوعية
            </Button>
          </div>
        </div>
      </div>

      <ContactDialog open={contactOpen} onOpenChange={setContactOpen} />
    </section>
  );
}
