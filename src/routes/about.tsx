import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  component: AboutPage,
});

const NAVY = "#111a2e";

const STEPS = [
  ["١. ابعت الرسالة", "الصق النص، أو ارفع تسجيل صوتي."],
  ["٢. بنحللها", "بنشوف الكلام واللينكات وعلامات النصب."],
  ["٣. بنوضح لك", "درجة الخطر وسببها بكلام بسيط."],
];

function AboutPage() {
  return (
    <main dir="rtl" className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <section className="rounded-3xl p-8 text-center text-white" style={{ background: NAVY }}>
        <h1 className="text-3xl font-bold">صَدى أمان</h1>
        <p className="mt-3 text-lg leading-8">
          وصلتك رسالة أو مكالمة مش مطمّن لها؟ افحصها هنا قبل ما ترد أو تحوّل فلوس.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-2xl bg-white px-8 py-3 text-lg font-bold"
          style={{ color: NAVY }}
        >
          ابدأ الفحص
        </Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {STEPS.map(([title, text]) => (
          <div key={title} className="rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="font-bold" style={{ color: NAVY }}>{title}</h2>
            <p className="mt-2 leading-7 text-slate-600">{text}</p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold" style={{ color: NAVY }}>خلي بالك</h2>
        <ul className="mt-3 list-disc space-y-2 pr-5 leading-7 text-slate-600">
          <li>عمرنا ما هنطلب منك كلمة سر البنك أو كود التفعيل أو فلوس.</li>
          <li>النتيجة تقدير وممكن تغلط. لو شاكك، كلّم حد من عيلتك أو البنك.</li>
          <li>امسح الأكواد وأرقام الحسابات قبل ما تلصق الرسالة.</li>
          <li>المحتوى بيتبعت لخدمات ذكاء اصطناعي وبحث وفحص لينكات من جوجل.</li>
        </ul>
      </section>
    </main>
  );
}
