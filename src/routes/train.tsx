import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/train")({
  component: TrainPage,
});

const QUESTIONS = [
  { text: "البنك: حسابك هيتقفل النهارده. ابعت كود التفعيل اللي وصلك.", scam: true, why: "البنك عمره ما يطلب الكود، والاستعجال علامة خطر." },
  { text: "ماما أنا هتأخر نص ساعة، متستنونيش على الغدا.", scam: false, why: "مفيش طلب فلوس ولا بيانات ولا ضغط." },
  { text: "مبروك! كسبت 50 ألف جنيه. حوّل 200 جنيه رسوم عشان تستلم.", scam: true, why: "الجايزة الحقيقية مش بتطلب منك تدفع." },
  { text: "أنا ابنك، ده رقم جديد. حوّلي 3000 على المحفظة بسرعة ومتقوليش لبابا.", scam: true, why: "رقم جديد واستعجال وسرية. اتصلي بابنك على رقمه القديم." },
  { text: "تيتا، إحنا جايين يوم الجمعة إن شاء الله.", scam: false, why: "رسالة عيلة عادية من غير أي طلب." },
  { text: "بعتلك فلوس بالغلط على المحفظة، رجّعهالي حالًا.", scam: true, why: "اتأكدي من رصيدك من التطبيق الرسمي الأول، ومتحوليش تحت ضغط." },
  { text: "فرصة شغل من البيت بمرتب كبير. ابعت صورة بطاقتك عشان نحجزلك.", scam: true, why: "طلب البطاقة بدري مع وعود كبيرة علامة نصب." },
  { text: "ميعادك في العيادة بكرة الساعة 6. لو مش هتقدر تيجي كلمنا.", scam: false, why: "تذكير عادي. ولو شاكك، كلم العيادة على رقمها اللي عندك." },
];

const YOUTH_QUESTIONS = [
  { text: "إنستجرام: حسابك هيتمسح خلال ساعة. سجل دخولك من اللينك ده.", scam: true, why: "استعجال ولينك تسجيل دخول. ادخل من التطبيق نفسه." },
  { text: "اشحن 5000 جوهرة ببلاش! بس ابعت إيميل اللعبة والباسورد.", scam: true, why: "محدش محتاج الباسورد بتاعك عشان يديك هدية." },
  { text: "هتيجي الدرس النهارده؟ ابعتلي صورة الواجب لو حليته.", scam: false, why: "كلام عادي من غير بيانات ولا فلوس." },
  { text: "أنا صاحبك، وصلك كود بالغلط على رقمك، ابعتهولي.", scam: true, why: "الكود ده غالبًا بيفتح حسابك إنت. اتصل بصاحبك واتأكد." },
  { text: "منحة مضمونة 100%! ادفع رسوم الحجز النهارده.", scam: true, why: "ضمان ودفع واستعجال. اتأكد من الموقع الرسمي للجهة." },
  { text: "الماتش بعد العصر، متتأخرش.", scam: false, why: "رسالة عادية." },
];

function TrainPage() {
  const [questions, setQuestions] = useState(QUESTIONS);
  useEffect(() => {
    try {
      if (localStorage.getItem("audience") === "youth") setQuestions(YOUTH_QUESTIONS);
    } catch {
      // التخزين مقفول
    }
  }, []);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const question = questions[index];

  const choose = (scam: boolean) => {
    setAnswer(scam);
    if (scam === question?.scam) setScore(score + 1);
  };
  const next = () => {
    setAnswer(null);
    setIndex(index + 1);
  };
  const restart = () => {
    setAnswer(null);
    setIndex(0);
    setScore(0);
  };

  const mainButton = "cursor-pointer rounded-2xl bg-primary px-6 py-4 text-xl font-extrabold text-primary-foreground";

  return (
    <div className="grid gap-5">
      <section className="rounded-3xl bg-primary p-6 text-center text-primary-foreground">
        <h1 className="text-3xl font-extrabold">اختبر نفسك</h1>
        <p className="mt-2 text-lg leading-8">اقرا الرسالة وقول: نصب ولا عادية؟</p>
      </section>

      {question ? (
        <section className="card-surface grid gap-4 p-6 text-center" aria-live="polite">
          <p className="text-sm font-bold text-muted-foreground">
            رسالة {index + 1} من {questions.length}
          </p>
          <p className="text-2xl font-bold leading-10">{question.text}</p>
          {answer === null ? (
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={() => choose(true)} className="cursor-pointer rounded-2xl bg-danger px-4 py-4 text-xl font-extrabold text-destructive-foreground">
                نصب
              </button>
              <button type="button" onClick={() => choose(false)} className={mainButton}>
                عادية
              </button>
            </div>
          ) : (
            <>
              <p className="text-xl font-extrabold">
                {answer === question.scam ? "إجابة صح 👏" : "خد بالك، إجابة غلط"}
              </p>
              <p className="text-lg leading-8 text-muted-foreground">{question.why}</p>
              <button type="button" onClick={next} className={mainButton}>
                {index + 1 < questions.length ? "الرسالة اللي بعدها" : "شوف النتيجة"}
              </button>
            </>
          )}
        </section>
      ) : (
        <section className="card-surface grid gap-4 p-8 text-center">
          <p className="text-3xl font-extrabold">
            جاوبت صح {score} من {questions.length}
          </p>
          <p className="text-lg leading-8">القاعدة: لو فيه استعجال أو طلب فلوس أو كود، وقف واتأكد.</p>
          <button type="button" onClick={restart} className={mainButton}>العب تاني</button>
          <Link to="/" className="font-bold underline">ارجع لفحص رسالة</Link>
        </section>
      )}
    </div>
  );
}
