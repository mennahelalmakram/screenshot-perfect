import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/lab")({
  component: LabPage,
});

// كل الأسماء دي خيالية للتدريب. الأصلي دايمًا هو noorpay.example
const ROOMS = [
  { name: "الحرف المتنكر", task: "أنهي لينك الأصلي؟", options: ["noorpay.example", "n00rpay.example", "noorpey.example"], answer: 0, hint: "بص على كل حرف لوحده.", why: "النصاب بيبدّل حرف o برقم 0، أو يغيّر حرف واحد." },
  { name: "حرفين شبه واحد", task: "أنا بنك «modern». أنهي المزيف؟", options: ["modern.example", "modem.example", "modern.example/login"], answer: 1, hint: "r و n جنب بعض شبه m.", why: "rn و m شبه بعض جدًا، خصوصًا على الموبايل." },
  { name: "فخ النقطة", task: "أنهي لينك هيوديك لموقع النصاب؟", options: ["pay.noorpay.example", "noorpay.example/help", "noorpay.example.gift-win.example"], answer: 2, hint: "اقرا الدومين من آخره، قبل أول /.", why: "صاحب الموقع هو آخر جزء قبل أول /، وهنا gift-win.example." },
  { name: "الشرطة البريئة", task: "وصلك «حدّث حسابك». أنهي الأصلي؟", options: ["noorpay-secure.example", "noorpay.example/secure", "secure-noorpay.example"], answer: 1, hint: "الشرطة بتعمل دومين جديد خالص.", why: "إضافة كلمة بشرطة بتعمل دومين تاني أي حد يقدر يشتريه." },
  { name: "علامة @", task: "اللينك ده رايح فين؟ https://noorpay.example@evil.example", options: ["noorpay.example", "evil.example", "الاتنين"], answer: 1, hint: "اللي قبل @ مش عنوان.", why: "المتصفح بيعتبر اللي قبل @ اسم مستخدم، والموقع الحقيقي بعدها." },
  { name: "القفل الخادع", task: "موقع فيه 🔒 و https. يبقى أكيد أمين؟", options: ["أيوه", "لأ"], answer: 1, hint: "القفل بيتكلم عن الاتصال بس.", why: "القفل معناه الاتصال مشفر، والنصاب يقدر يعمل ده لموقعه." },
];

const POINTS = 100;

function LabPage() {
  const [room, setRoom] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [hint, setHint] = useState(false);
  const [xp, setXp] = useState(0);
  const current = ROOMS[room];

  const pick = (index: number) => {
    setPicked(index);
    if (index === current?.answer) setXp(xp + (hint ? POINTS / 2 : POINTS));
  };
  const next = () => {
    setRoom(room + 1);
    setPicked(null);
    setHint(false);
  };
  const restart = () => {
    setRoom(0);
    setPicked(null);
    setHint(false);
    setXp(0);
  };
  const rank = xp >= 550 ? "صياد الفخاخ 🏆" : xp >= 350 ? "محقق 🔎" : "مبتدئ 🐣";
  const button = "cursor-pointer rounded-2xl bg-primary px-5 py-3 text-lg font-extrabold text-primary-foreground";

  return (
    <div className="grid gap-5">
      <section className="rounded-3xl bg-primary p-6 text-primary-foreground">
        <h1 className="text-3xl font-extrabold">🧪 معمل الدومينات</h1>
        <p className="mt-2 leading-7">6 غرف، وكل غرفة فيها فخ. تقدر تعديهم كلهم؟</p>
        <progress className="mt-4 h-3 w-full" max={ROOMS.length} value={room} aria-label="تقدمك" />
        <p className="mt-2 font-bold">XP: {xp}</p>
      </section>

      {current ? (
        <section className="card-surface grid gap-4 p-6" aria-live="polite">
          <p className="text-sm font-bold text-muted-foreground">
            الغرفة {room + 1}: {current.name}
          </p>
          <h2 className="text-xl font-extrabold">{current.task}</h2>
          {current.options.map((option, index) => (
            <button
              key={option}
              type="button"
              dir="auto"
              disabled={picked !== null}
              onClick={() => pick(index)}
              className={`cursor-pointer rounded-xl border-2 p-4 text-center font-mono text-lg break-all ${
                picked !== null && index === current.answer
                  ? "bg-brand-soft font-bold text-brand"
                  : picked === index
                    ? "bg-danger-soft text-danger-ink"
                    : ""
              }`}
            >
              {option}
            </button>
          ))}
          {picked === null ? (
            <>
              <button type="button" onClick={() => setHint(true)} className="cursor-pointer font-bold underline">
                💡 تلميح (بنص النقط)
              </button>
              {hint && <p className="text-center text-muted-foreground">{current.hint}</p>}
            </>
          ) : (
            <>
              <p className="text-center text-xl font-extrabold">
                {picked === current.answer ? "عدّيت الغرفة ✅" : "وقعت في الفخ ❌"}
              </p>
              <p className="text-center leading-8">{current.why}</p>
              <button type="button" onClick={next} className={button}>
                {room + 1 < ROOMS.length ? "الغرفة اللي بعدها" : "شوف رتبتك"}
              </button>
            </>
          )}
        </section>
      ) : (
        <section className="card-surface grid gap-4 p-8 text-center">
          <p className="text-3xl font-extrabold">{rank}</p>
          <p className="text-xl">
            جمعت {xp} من {ROOMS.length * POINTS} XP
          </p>
          <button type="button" onClick={restart} className={button}>
            العب تاني
          </button>
        </section>
      )}
    </div>
  );
}
