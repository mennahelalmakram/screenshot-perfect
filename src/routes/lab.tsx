import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

export const Route = createFileRoute("/lab")({
  component: LabPage,
});

// كل الأسماء خيالية للتدريب. [الاسم، السؤال، الصح، غلط، غلط، تلميح، الشرح]
const POOL: string[][] = [
  ["رقم مكان حرف", "الأصلي هو noorpay.example، أنهي هو؟", "noorpay.example", "n00rpay.example", "n0orpay.example", "بص على كل حرف لوحده.", "الرقم 0 شبه حرف o."],
  ["rn شبه m", "الأصلي هو modern.example، أنهي هو؟", "modern.example", "modem.example", "modernn.example", "بص على كل حرف لوحده.", "rn و m شبه بعض جدًا."],
  ["حرف L متنكر", "الأصلي هو skyline.example، أنهي هو؟", "skyline.example", "sky1ine.example", "skyIine.example", "بص على كل حرف لوحده.", "رقم 1 وحرف I الكبير شبه حرف l."],
  ["vv شبه w", "الأصلي هو newsway.example، أنهي هو؟", "newsway.example", "nevvsway.example", "newsvvay.example", "بص على كل حرف لوحده.", "حرفين v جنب بعض شبه w."],
  ["حرف ناقص", "الأصلي هو bluemarket.example، أنهي هو؟", "bluemarket.example", "bluemarkt.example", "blumarket.example", "بص على كل حرف لوحده.", "العين بتكمّل الحرف الناقص لوحدها."],
  ["حرف زيادة", "الأصلي هو gamezone.example، أنهي هو؟", "gamezone.example", "gamezonee.example", "gammezone.example", "بص على كل حرف لوحده.", "الحرف المكرر صعب يتلاحظ."],
  ["حروف متبدلة", "الأصلي هو schoolhub.example، أنهي هو؟", "schoolhub.example", "shcoolhub.example", "schoolhbu.example", "بص على كل حرف لوحده.", "بنقرا الكلمة كلها مش حرف حرف."],
  ["فخ النقطة", "أنهي لينك تبع noorpay.example فعلًا؟", "help.noorpay.example", "noorpay.example.login-check.example", "noorpay.help-desk.example", "اقرا من آخر العنوان، قبل أول /.", "صاحب الموقع هو آخر جزء قبل أول /."],
  ["فخ النقطة", "أنهي لينك تبع gamezone.example فعلًا؟", "help.gamezone.example", "gamezone.example.login-check.example", "gamezone.help-desk.example", "اقرا من آخر العنوان، قبل أول /.", "صاحب الموقع هو آخر جزء قبل أول /."],
  ["فخ النقطة", "أنهي لينك تبع schoolhub.example فعلًا؟", "help.schoolhub.example", "schoolhub.example.login-check.example", "schoolhub.help-desk.example", "اقرا من آخر العنوان، قبل أول /.", "صاحب الموقع هو آخر جزء قبل أول /."],
  ["فخ النقطة", "أنهي لينك تبع shipfast.example فعلًا؟", "help.shipfast.example", "shipfast.example.login-check.example", "shipfast.help-desk.example", "اقرا من آخر العنوان، قبل أول /.", "صاحب الموقع هو آخر جزء قبل أول /."],
  ["فخ النقطة", "أنهي لينك تبع cloudbox.example فعلًا؟", "help.cloudbox.example", "cloudbox.example.login-check.example", "cloudbox.help-desk.example", "اقرا من آخر العنوان، قبل أول /.", "صاحب الموقع هو آخر جزء قبل أول /."],
  ["الكلمة البريئة", "أنهي صفحة تبع noorpay.example؟", "noorpay.example/secure", "noorpay-secure.example", "secure-noorpay.example", "الشرطة أو الكلمة الزيادة بتعمل دومين جديد.", "بعد الـ/ صفحة جوه الموقع، لكن الشرطة دومين تاني خالص."],
  ["الكلمة البريئة", "أنهي صفحة تبع skyline.example؟", "skyline.example/verify", "skyline-verify.example", "verify-skyline.example", "الشرطة أو الكلمة الزيادة بتعمل دومين جديد.", "بعد الـ/ صفحة جوه الموقع، لكن الشرطة دومين تاني خالص."],
  ["الكلمة البريئة", "أنهي صفحة تبع gamezone.example؟", "gamezone.example/gift", "gamezone-gift.example", "gift-gamezone.example", "الشرطة أو الكلمة الزيادة بتعمل دومين جديد.", "بعد الـ/ صفحة جوه الموقع، لكن الشرطة دومين تاني خالص."],
  ["الكلمة البريئة", "أنهي صفحة تبع schoolhub.example؟", "schoolhub.example/login", "schoolhub-login.example", "login-schoolhub.example", "الشرطة أو الكلمة الزيادة بتعمل دومين جديد.", "بعد الـ/ صفحة جوه الموقع، لكن الشرطة دومين تاني خالص."],
  ["الكلمة البريئة", "أنهي صفحة تبع shipfast.example؟", "shipfast.example/track", "shipfast-track.example", "track-shipfast.example", "الشرطة أو الكلمة الزيادة بتعمل دومين جديد.", "بعد الـ/ صفحة جوه الموقع، لكن الشرطة دومين تاني خالص."],
  ["علامة @", "رايح فين؟ https://noorpay.example@evil.example", "evil.example", "noorpay.example", "الاتنين مع بعض", "اللي قبل @ مش عنوان.", "المتصفح بيعتبر اللي قبل @ اسم مستخدم."],
  ["علامة @", "رايح فين؟ https://cloudbox.example@prize.example", "prize.example", "cloudbox.example", "الاتنين مع بعض", "اللي قبل @ مش عنوان.", "المتصفح بيعتبر اللي قبل @ اسم مستخدم."],
  ["علامة @", "رايح فين؟ https://skyline.example@fast-win.example", "fast-win.example", "skyline.example", "الاتنين مع بعض", "اللي قبل @ مش عنوان.", "المتصفح بيعتبر اللي قبل @ اسم مستخدم."],
  ["علامة @", "رايح فين؟ https://shipfast.example@pay-now.example", "pay-now.example", "shipfast.example", "الاتنين مع بعض", "اللي قبل @ مش عنوان.", "المتصفح بيعتبر اللي قبل @ اسم مستخدم."],
  ["علامة @", "رايح فين؟ https://gamezone.example@free-coins.example", "free-coins.example", "gamezone.example", "الاتنين مع بعض", "اللي قبل @ مش عنوان.", "المتصفح بيعتبر اللي قبل @ اسم مستخدم."],
  ["القفل الخادع", "موقع عليه 🔒. ده معناه إيه؟", "الاتصال مشفر بس", "الموقع أمين أكيد", "الموقع حكومي", "فكر: إيه اللي ممكن يتزور؟", "النصاب يقدر يعمل https لموقعه."],
  ["لينك مختصر", "وصلك لينك مختصر لجايزة. تعمل إيه؟", "ماتفتحوش وادخل الموقع الرسمي", "تفتحه وتشوف", "تبعته لصحابك", "فكر: إيه اللي ممكن يتزور؟", "اللينك المختصر مخبي وجهته."],
  ["QR على الحيطة", "QR ملزوق فوق QR تاني. تعمل إيه؟", "ماتمسحوش وبلّغ صاحب المكان", "تمسحه وتدفع", "تمسحه وتكتب بياناتك", "فكر: إيه اللي ممكن يتزور؟", "الملصق الزيادة ممكن يوديك لموقع مزيف."],
  ["الإعلان الأول", "أول نتيجة في البحث مكتوب عليها إعلان. يعني؟", "حد دافع عشان تظهر", "أكيد الموقع الرسمي", "جوجل ضمناه", "فكر: إيه اللي ممكن يتزور؟", "الإعلانات ممكن يتسغلها النصابين، فاقرا الدومين."],
  ["كود التحقق", "صاحبك طلب الكود اللي وصلك. تعمل إيه؟", "ماتبعتوش وكلمه تليفون", "تبعته بسرعة", "تبعت نصه", "فكر: إيه اللي ممكن يتزور؟", "الكود ده غالبًا بيفتح حسابك إنت."],
  ["الاسم الظاهر", "إيميل اسمه «الدعم الفني». تتأكد إزاي؟", "تقرا العنوان الكامل", "من الاسم", "من اللوجو", "فكر: إيه اللي ممكن يتزور؟", "الاسم واللوجو أي حد يقدر يكتبهم."],
  ["النافذة المرعبة", "صفحة بتقول «جهازك فيه فيروس، حمّل دلوقتي».", "تقفل الصفحة", "تحمّل البرنامج", "تتصل بالرقم", "فكر: إيه اللي ممكن يتزور؟", "التخويف والاستعجال علامة فخ."],
  ["امتداد تاني", "الأصلي noorpay.example، وظهرلك noorpay.test", "دومين تاني لازم تتأكد منه", "نفس الموقع أكيد", "فرع رسمي أكيد", "فكر: إيه اللي ممكن يتزور؟", "تغيير آخر الدومين يعني ممكن صاحب تاني."],
];

const PER_GAME = 6;

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

function toRoom(row: string[]) {
  const [name = "", task = "", right = "", wrong1 = "", wrong2 = "", hint = "", why = ""] = row;
  const options = shuffle([right, wrong1, wrong2]);
  return { name, task, options, answer: options.indexOf(right), hint, why };
}

const POINTS = 100;

function LabPage() {
  const [room, setRoom] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [hint, setHint] = useState(false);
  const [xp, setXp] = useState(0);
  const [rooms, setRooms] = useState<ReturnType<typeof toRoom>[]>([]);
  const deck = useRef<string[][]>([]);
  const current = rooms[room];

  const deal = () => {
    if (deck.current.length < PER_GAME) deck.current = shuffle(POOL);
    setRooms(deck.current.splice(0, PER_GAME).map(toRoom));
  };
  useEffect(() => {
    if (!rooms.length) deal();
  }, []);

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
    deal();
  };
  const rank = xp >= 550 ? "صياد الفخاخ 🏆" : xp >= 350 ? "محقق 🔎" : "مبتدئ 🐣";
  const button = "cursor-pointer rounded-2xl bg-primary px-5 py-3 text-lg font-extrabold text-primary-foreground";

  return (
    <div className="grid gap-5">
      <section className="rounded-3xl bg-primary p-6 text-primary-foreground">
        <h1 className="text-3xl font-extrabold">🧪 معمل الدومينات</h1>
        <p className="mt-2 leading-7">كل لعبة 6 غرف جديدة من 30. تقدر تعديهم كلهم؟</p>
        <progress className="mt-4 h-3 w-full" max={PER_GAME} value={room} aria-label="تقدمك" />
        <p className="mt-2 font-bold">XP: {xp}</p>
      </section>

      {!rooms.length ? null : current ? (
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
                {room + 1 < PER_GAME ? "الغرفة اللي بعدها" : "شوف رتبتك"}
              </button>
            </>
          )}
        </section>
      ) : (
        <section className="card-surface grid gap-4 p-8 text-center">
          <p className="text-3xl font-extrabold">{rank}</p>
          <p className="text-xl">
            جمعت {xp} من {PER_GAME * POINTS} XP
          </p>
          <button type="button" onClick={restart} className={button}>
            العب تاني
          </button>
        </section>
      )}
    </div>
  );
}
