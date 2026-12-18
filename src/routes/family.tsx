import { createFileRoute } from "@tanstack/react-router";
import { Eye, EyeOff, KeyRound, Phone, Trash2, UserPlus, Users } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useContacts, useSafeWord } from "@/lib/storage";

export const Route = createFileRoute("/family")({
  head: () => ({
    meta: [
      { title: "العيلة والطوارئ — صَدى أمان" },
      {
        name: "description",
        content:
          "أضف جهات اتصال موثقة من العيلة واتفقوا على كلمة سر عائلية للتأكد من أي طارئ حقيقي قبل تحويل أي مال.",
      },
      { property: "og:title", content: "العيلة والطوارئ — صَدى أمان" },
      {
        property: "og:description",
        content: "جهات اتصال الطوارئ وكلمة السر العائلية في مكان واحد، محفوظة على جهازك فقط.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FamilyPage,
});

const PHONE_PATTERN = /^\+?\d{7,15}$/;
const fieldClass = "tap mt-1.5 rounded-xl bg-background px-3 text-base";

function SafeWordCard() {
  const [safeWord, setSafeWord] = useSafeWord();
  const [draft, setDraft] = useState("");
  const [visible, setVisible] = useState(false);

  useEffect(() => setDraft(safeWord), [safeWord]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = draft.trim();
    if (value.length > 0 && value.length < 3) {
      toast.error("اختر كلمة سر من ثلاثة أحرف على الأقل.");
      return;
    }
    setSafeWord(value);
    toast.success(value ? "تم حفظ كلمة السر العائلية" : "تم حذف كلمة السر العائلية");
  };

  return (
    <section aria-labelledby="safe-word-title" className="card-surface p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
          <KeyRound className="size-6" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 id="safe-word-title" className="text-lg font-extrabold">
            كلمة السر العائلية
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            كلمة يعرفها أفراد العيلة فقط. لو اتصل بك «ابنك» يطلب مالًا عاجلًا، اسأله عنها أولًا.
          </p>
        </div>
      </div>
      <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div>
          <Label htmlFor="safe-word" className="font-bold">
            الكلمة المتفق عليها
          </Label>
          <div className="relative">
            <Input
              id="safe-word"
              type={visible ? "text" : "password"}
              autoComplete="off"
              maxLength={40}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="مثال: ياسمين البلكونة"
              className={`${fieldClass} pe-12`}
            />
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              aria-label={visible ? "إخفاء كلمة السر" : "إظهار كلمة السر"}
              className="absolute end-1 top-1/2 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-accent"
            >
              {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
        </div>
        <Button type="submit" className="tap h-auto rounded-xl px-6 py-3 text-base font-bold">
          حفظ الكلمة
        </Button>
      </form>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        لا تكتبها في أي رسالة ولا تقلها لأي متصل. قولوها لبعض وجهًا لوجه فقط.
      </p>
    </section>
  );
}

function FamilyPage() {
  const [contacts, setContacts] = useContacts();
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [phone, setPhone] = useState("");

  const add = (event: FormEvent) => {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.replace(/[\s-]/g, "");
    if (cleanName.length < 2) {
      toast.error("اكتب اسم جهة الاتصال.");
      return;
    }
    if (!PHONE_PATTERN.test(cleanPhone)) {
      toast.error("رقم الهاتف غير صحيح. اكتبه بالأرقام فقط، مثل 01012345678.");
      return;
    }
    setContacts((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: cleanName.slice(0, 60),
        relation: relation.trim().slice(0, 40) || "من العيلة",
        phone: cleanPhone,
      },
    ]);
    setName("");
    setRelation("");
    setPhone("");
    toast.success("تمت إضافة جهة الاتصال الموثقة");
  };

  const remove = (id: string) => {
    setContacts((prev) => prev.filter((contact) => contact.id !== id));
    toast.success("تم حذف جهة الاتصال");
  };

  return (
    <div className="grid gap-5">
      <div>
        <h1 className="text-2xl font-extrabold">العيلة والطوارئ</h1>
        <p className="mt-1 leading-relaxed text-muted-foreground">
          أشخاص تثق فيهم تتصل بهم قبل أي تحويل أو مشاركة بيانات.
        </p>
      </div>

      <SafeWordCard />

      <section aria-labelledby="contacts-title" className="card-surface p-5">
        <h2 id="contacts-title" className="flex items-center gap-2 text-lg font-extrabold">
          <Users className="size-5 text-brand" aria-hidden="true" />
          جهات الاتصال الموثقة
        </h2>

        {contacts.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-input p-4 text-center text-sm leading-relaxed text-muted-foreground">
            لا توجد جهات اتصال بعد. أضف أول شخص من العيلة بالأسفل.
          </p>
        ) : (
          <ul className="mt-3 grid gap-2.5">
            {contacts.map((contact) => (
              <li
                key={contact.id}
                className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 rounded-xl border border-border bg-background p-3"
              >
                <span className="min-w-0">
                  <span className="block truncate font-bold">{contact.name}</span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {contact.relation} · <span dir="ltr">{contact.phone}</span>
                  </span>
                </span>
                <Button
                  asChild
                  className="tap h-auto rounded-xl bg-safe px-4 py-2 font-bold text-primary-foreground hover:bg-safe/90"
                >
                  <a href={`tel:${contact.phone}`} aria-label={`اتصال بـ ${contact.name}`}>
                    <Phone aria-hidden="true" />
                    اتصال
                  </a>
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => remove(contact.id)}
                  aria-label={`حذف ${contact.name}`}
                  className="tap h-auto rounded-xl px-3 text-danger-ink hover:bg-danger-soft hover:text-danger-ink"
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={add} className="mt-5 grid gap-3 border-t border-border pt-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="contact-name" className="font-bold">
              الاسم
            </Label>
            <Input
              id="contact-name"
              value={name}
              maxLength={60}
              onChange={(event) => setName(event.target.value)}
              placeholder="مثال: أحمد"
              className={fieldClass}
            />
          </div>
          <div>
            <Label htmlFor="contact-relation" className="font-bold">
              صلة القرابة
            </Label>
            <Input
              id="contact-relation"
              value={relation}
              maxLength={40}
              onChange={(event) => setRelation(event.target.value)}
              placeholder="مثال: ابني"
              className={fieldClass}
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="contact-phone" className="font-bold">
              رقم الهاتف
            </Label>
            <Input
              id="contact-phone"
              type="tel"
              inputMode="tel"
              dir="ltr"
              value={phone}
              maxLength={20}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="01012345678"
              className={`${fieldClass} text-end`}
            />
          </div>
          <Button
            type="submit"
            className="tap h-auto rounded-xl px-6 py-3 text-base font-bold sm:col-span-2 [&_svg]:size-5"
          >
            <UserPlus aria-hidden="true" />
            إضافة جهة اتصال
          </Button>
        </form>
      </section>
    </div>
  );
}
