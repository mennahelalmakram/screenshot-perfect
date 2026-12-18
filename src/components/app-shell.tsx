import { Link } from "@tanstack/react-router";
import { History, MicOff, ScanSearch, ShieldCheck, Smartphone, Users } from "lucide-react";
import { useEffect, type ReactNode } from "react";

import { BrandMark } from "@/components/brand-mark";
import { Switch } from "@/components/ui/switch";
import { GOLDEN_RULE } from "@/lib/analysis";
import { useSeniorMode } from "@/lib/storage";

const TABS = [
  { to: "/", label: "فحص رسالة", icon: ScanSearch },
  { to: "/history", label: "سجل التنبيهات", icon: History },
  { to: "/family", label: "العيلة والطوارئ", icon: Users },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const [senior, setSenior] = useSeniorMode();

  useEffect(() => {
    document.documentElement.classList.toggle("senior", senior);
  }, [senior]);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-primary text-primary-foreground shadow-lift">
        <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-6">
          <Link to="/" className="flex min-w-0 items-center gap-3 rounded-xl">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-foreground/10 ring-1 ring-primary-foreground/15">
              <BrandMark className="size-7" />
            </span>
            <span className="min-w-0">
              <span className="block text-lg leading-tight font-extrabold whitespace-nowrap">
                صَدى أمان
              </span>
              <span className="hidden text-xs leading-snug text-navy-muted md:block">
                نسمع معك... ونحميك من الاحتيال
              </span>
            </span>
          </Link>

          <nav aria-label="التنقل الرئيسي" className="hidden justify-center gap-1 md:flex">
            {TABS.map((tab) => (
              <Link
                key={tab.to}
                to={tab.to}
                activeOptions={{ exact: true }}
                className="rounded-full px-3 py-2 text-sm font-medium text-navy-muted transition-colors hover:text-primary-foreground data-[status=active]:bg-primary-foreground/12 data-[status=active]:text-primary-foreground"
              >
                {tab.label}
              </Link>
            ))}
          </nav>

          <label className="flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-primary-foreground/10 py-1.5 ps-3 pe-1.5 ring-1 ring-primary-foreground/15">
            <span className="text-xs font-bold">وضع كبار السن</span>
            <Switch
              dir="ltr"
              checked={senior}
              onCheckedChange={setSenior}
              aria-label="وضع كبار السن"
              className="h-7 w-12 data-[state=checked]:bg-safe data-[state=unchecked]:bg-primary-foreground/25 [&>span]:size-6 [&>span]:data-[state=checked]:translate-x-5"
            />
          </label>

          <p className="col-span-2 -mt-1 text-xs leading-snug text-navy-muted md:hidden">
            نسمع معك... ونحميك من الاحتيال
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-5 pb-8">{children}</main>

      <footer className="mx-auto max-w-3xl px-4 pb-32 md:pb-12">
        <section
          aria-labelledby="privacy-title"
          className="rounded-2xl border border-border bg-secondary/70 p-5"
        >
          <h2 id="privacy-title" className="flex items-center gap-2 text-sm font-bold">
            <ShieldCheck className="size-5 text-safe-ink" aria-hidden="true" />
            الشفافية والخصوصية
          </h2>
          <ul className="mt-3 grid gap-2.5 text-sm leading-relaxed text-muted-foreground">
            <li className="flex gap-2.5">
              <ScanSearch className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              نحلل فقط المقاطع التي ترفعها أو تسجلها بنفسك والنصوص التي تلصقها، وتُرسل للتحليل
              بالذكاء الاصطناعي عند طلبك فقط.
            </li>
            <li className="flex gap-2.5">
              <MicOff className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              التطبيق لا يسجل مكالماتك في الخلفية أبدًا، والميكروفون يعمل فقط حين تضغط زر التسجيل.
            </li>
            <li className="flex gap-2.5">
              <Smartphone className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              سجل التنبيهات وجهات الاتصال وكلمة السر العائلية محفوظة على جهازك فقط.
            </li>
          </ul>
          <p className="mt-4 rounded-xl border border-caution/40 bg-caution-soft px-4 py-3 text-sm leading-relaxed font-bold text-caution-ink">
            {GOLDEN_RULE}
          </p>
        </section>
      </footer>

      <nav
        aria-label="التنقل السفلي"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] shadow-lift backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-3xl grid-cols-3">
          {TABS.map((tab) => (
            <Link
              key={tab.to}
              to={tab.to}
              activeOptions={{ exact: true }}
              className="group flex flex-col items-center gap-1 px-1 py-2.5 text-xs font-medium text-muted-foreground data-[status=active]:font-bold data-[status=active]:text-primary"
            >
              <span className="grid h-8 w-14 place-items-center rounded-full transition-colors group-data-[status=active]:bg-primary group-data-[status=active]:text-primary-foreground">
                <tab.icon className="size-5" aria-hidden="true" />
              </span>
              {tab.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
