import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

export const Route = createFileRoute("/guard")({
  component: GuardPage,
});

const SIGNS = [
  { label: "طلب كود أو باسورد", pattern: /كود|الرقم السري|باسورد|كلمة السر|رمز التأكيد/ },
  { label: "طلب فلوس أو تحويل", pattern: /حول|حوّل|فلوس|انستا|إنستا|فودافون كاش|محفظ|رسوم/ },
  { label: "استعجال أو تهديد", pattern: /بسرعة|حالا|حالًا|دلوقتي حالا|هيتقفل|هيتوقف|آخر فرصة/ },
  { label: "طلب سرية", pattern: /متقولش|ما تقولش|متقوليش|سر بينا/ },
];

const WARNING = "خد بالك. دي علامات نصب. اقفل الخط وكلم حد من عيلتك.";

function GuardPage() {
  const [listening, setListening] = useState(false);
  const [found, setFound] = useState<string[]>([]);
  const [error, setError] = useState("");
  const recognition = useRef<any>(null);
  const warned = useRef(false);

  const stop = () => {
    const current = recognition.current;
    recognition.current = null;
    current?.stop();
    setListening(false);
  };

  useEffect(() => stop, []);

  const start = () => {
    const w = window as any;
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recognition) {
      setError("المتصفح ده مش بيدعم الاستماع. جرّب Chrome على أندرويد.");
      return;
    }
    setError("");
    setFound([]);
    warned.current = false;
    const rec = new Recognition();
    rec.lang = "ar-EG";
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (event: any) => {
      const text = Array.from(event.results as ArrayLike<any>)
        .map((r) => r[0].transcript)
        .join(" ");
      const hits = SIGNS.filter((s) => s.pattern.test(text)).map((s) => s.label);
      if (!hits.length) return;
      setFound((old) => [...new Set([...old, ...hits])]);
      if (!warned.current) {
        warned.current = true;
        const speech = new SpeechSynthesisUtterance(WARNING);
        speech.lang = "ar-EG";
        window.speechSynthesis.speak(speech);
        navigator.vibrate?.([500, 200, 500]);
      }
    };
    rec.onerror = (event: any) => {
      if (event.error === "no-speech") return;
      setError("الاستماع وقف. اتأكد من صلاحية الميكروفون والإنترنت.");
      stop();
    };
    rec.onend = () => {
      if (recognition.current === rec) rec.start();
    };
    recognition.current = rec;
    rec.start();
    setListening(true);
  };

  const danger = found.length > 0;

  return (
    <div className="grid gap-5">
      <section className="rounded-3xl bg-primary p-6 text-center text-primary-foreground">
        <h1 className="text-3xl font-extrabold">🛡️ حارس المكالمة</h1>
        <p className="mt-2 text-lg leading-8">
          شغّل المكالمة سبيكر على تليفون، وافتح الصفحة دي على تليفون تاني جنبه.
        </p>
      </section>

      <button
        type="button"
        onClick={listening ? stop : start}
        className="mx-auto size-48 cursor-pointer rounded-full bg-brand text-2xl font-extrabold text-primary-foreground"
      >
        {listening ? "وقّف الحارس" : "شغّل الحارس"}
      </button>

      <div aria-live="assertive">
        {error && <p className="card-surface p-4 text-center font-bold">{error}</p>}
        {danger ? (
          <section className="rounded-3xl bg-danger p-6 text-center text-destructive-foreground">
            <p className="text-3xl font-extrabold">اقفل الخط!</p>
            <ul className="mt-3 text-xl leading-9">
              {found.map((sign) => (
                <li key={sign}>{sign}</li>
              ))}
            </ul>
            <Link to="/family" className="mt-4 inline-block rounded-2xl bg-background px-6 py-3 text-lg font-extrabold text-foreground">
              كلّم العيلة
            </Link>
          </section>
        ) : (
          listening && <p className="card-surface p-4 text-center text-lg font-bold">الحارس بيسمع…</p>
        )}
      </div>

      <p className="text-center text-sm leading-6 text-muted-foreground">
        نموذج أولي: بيدور على كلمات معينة، وممكن يغلط أو يفوّت. سكوته مش معناه إن المكالمة آمنة. المتصفح
        ممكن يبعت الصوت لخدمة خارجية، وعرّف الطرف التاني إن فيه حد بيسمع.
      </p>
    </div>
  );
}
