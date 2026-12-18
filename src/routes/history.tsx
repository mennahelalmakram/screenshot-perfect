import { createFileRoute, Link } from "@tanstack/react-router";
import { Copy, Inbox, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { LEVEL_STYLE } from "@/components/level-style";
import { LevelPill, ReasonList, SourceBadge, copyFamilySummary } from "@/components/result-card";
import { Button } from "@/components/ui/button";
import { levelFromScore } from "@/lib/analysis";
import { useHistory } from "@/lib/storage";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "سجل التنبيهات — صَدى أمان" },
      {
        name: "description",
        content: "كل الرسائل التي فحصتها وحفظتها كدليل بلاغ، مرتبة بالوقت ومحفوظة على جهازك فقط.",
      },
      { property: "og:title", content: "سجل التنبيهات — صَدى أمان" },
      {
        property: "og:description",
        content: "راجع نتائج الفحص المحفوظة وشاركها مع العيلة أو استخدمها كدليل عند البلاغ.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HistoryPage,
});

const timeFormat = new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short" });

function HistoryPage() {
  const [history, setHistory] = useHistory();

  const remove = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    toast.success("تم حذف التنبيه من السجل");
  };

  return (
    <div className="grid gap-5">
      <div>
        <h1 className="text-2xl font-extrabold">سجل التنبيهات</h1>
        <p className="mt-1 leading-relaxed text-muted-foreground">
          الرسائل التي حفظتها كدليل بلاغ. محفوظة على هذا الجهاز فقط.
        </p>
      </div>

      {history.length === 0 ? (
        <div className="card-surface flex flex-col items-center gap-3 p-8 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-secondary text-muted-foreground">
            <Inbox className="size-8" aria-hidden="true" />
          </span>
          <p className="text-lg font-extrabold">السجل فارغ</p>
          <p className="max-w-sm leading-relaxed text-muted-foreground">
            بعد فحص أي رسالة اضغط «حفظ دليل البلاغ» لتظهر هنا.
          </p>
          <Button asChild className="tap mt-1 h-auto rounded-xl px-6 py-3 text-base font-bold">
            <Link to="/">فحص رسالة الآن</Link>
          </Button>
        </div>
      ) : (
        <ol className="relative grid gap-4 border-s-2 border-border ps-5">
          {history.map((scan) => {
            const level = levelFromScore(scan.score);
            return (
              <li key={scan.id} className="relative">
                <span
                  className={cn(
                    "absolute top-5 -start-[1.72rem] size-3.5 rounded-full ring-4 ring-background",
                    LEVEL_STYLE[level].dot,
                  )}
                  aria-hidden="true"
                />
                <article className="card-surface p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <LevelPill score={scan.score} />
                    <span className={cn("text-sm font-extrabold tabular-nums", LEVEL_STYLE[level].ink)}>
                      {scan.score}٪
                    </span>
                    <SourceBadge scan={scan} />
                  </div>
                  <h2 className="mt-3 leading-snug font-extrabold">{scan.headline}</h2>
                  <time
                    dateTime={new Date(scan.createdAt).toISOString()}
                    className="mt-1 block text-sm text-muted-foreground"
                  >
                    {timeFormat.format(scan.createdAt)}
                  </time>
                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm font-bold text-brand">
                      عرض الأسباب والتفاصيل
                    </summary>
                    <div className="mt-3 grid gap-3">
                      <ReasonList scan={scan} />
                      {scan.transcript ? (
                        <p className="rounded-xl bg-secondary p-3 text-sm leading-loose text-muted-foreground">
                          {scan.transcript}
                        </p>
                      ) : null}
                    </div>
                  </details>
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
                    <Button
                      variant="outline"
                      onClick={() => void copyFamilySummary(scan)}
                      className="tap h-auto rounded-xl px-4 py-2 font-bold"
                    >
                      <Copy aria-hidden="true" />
                      نسخ الملخص
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => remove(scan.id)}
                      className="tap h-auto rounded-xl px-4 py-2 font-bold text-danger-ink hover:bg-danger-soft hover:text-danger-ink"
                    >
                      <Trash2 aria-hidden="true" />
                      حذف
                    </Button>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
