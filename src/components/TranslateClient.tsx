"use client";

import { useMemo, useState } from "react";
import { Reveal, Tag } from "./ui";

type Phrase = any;

const CATS = ["الكل", "السعر والتفاوض", "الدفع", "الجودة", "التأخير", "الجمارك", "الاستعلام", "التوثيق", "اللغة والثقافة", "المرتجعات"];

const SITUATIONS = [
  { t: "المورد يرفض خفض السعر", d: "لديك عرض منافس أرخص 12٪ وتحتاج مساحة للتفاوض دون إهانته." },
  { t: "يريد دفعاً كاملاً مقدماً", d: "تحتاج حماية رأس المال مع إبقاء الطرف الثاني ملتزماً." },
  { t: "تأخرت الشحنة 6 أيام", d: "الموسم على وشك الانتهاء وتريد تاريخاً جديداً أو تعويضاً." },
  { t: "السلعة مختلفة عن العينة", d: "الفحص أثبت عدم المطابقة في اللون والوزن." },
  { t: "أحتاج شهادة منشأ قبل الشحن", d: "السلعة تخضع لقواعد منشأ مفضّلة." },
  { t: "طلب عرض سعر موحّد", d: "ستة موردين ومعايير مختلفة — تحتاج نموذجاً واحداً." },
];

function speak(text: string, lang: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 0.95;
  window.speechSynthesis.speak(u);
}

function CopyBtn({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        } catch {
          /* ignore */
        }
      }}
      className="border border-rule px-2.5 py-1 text-[11.5px] text-kraft transition-colors hover:border-port hover:text-port"
    >
      {done ? "نُسخ ✓" : label}
    </button>
  );
}

export default function TranslateClient({ phrases }: { phrases: Phrase[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("الكل");
  const [busy, setBusy] = useState(false);
  const [remote, setRemote] = useState<Phrase[] | null>(null);
  const [openId, setOpenId] = useState<number | null>(phrases[0]?.id ?? null);

  const base = useMemo(
    () => (cat === "الكل" ? phrases : phrases.filter((p) => p.categoryAr === cat)),
    [phrases, cat],
  );

  const results = remote ?? base.slice(0, 12);

  const ask = async (text = q) => {
    if (!text.trim()) {
      setRemote(null);
      return;
    }
    setBusy(true);
    try {
      const r = await fetch(`/api/match?kind=phrases&q=${encodeURIComponent(text)}`);
      const j = await r.json();
      setRemote(j.results);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      {/* طاولة التفاوض */}
      <div className="grid gap-6 lg:grid-cols-[1fr_1.35fr]">
        <div className="border-2 border-ink bg-deep p-6 text-paper">
          <div className="doc-label text-paper/60">YOUR POSITION · موقفك</div>
          <h3 className="mt-2 font-display text-[26px] font-bold leading-snug">اكتب ما تريد قوله بالعربية</h3>
          <p className="mt-2 text-[14px] leading-relaxed text-paper/70">
            اكتب جملة واحدة أو اختر موقفاً جاهزاً، فيقترح الجسر أفضل ثلاث عبارات بلغة المورد — مع النبرة ومتى
            تُستخدم.
          </p>
          <textarea
            value={q}
            onChange={(e) => setQ(e.target.value)}
            rows={4}
            placeholder="مثال: أريد خفض السعر لأن عرض منافس أقل بـ12٪…"
            className="mt-4 w-full border border-paper/30 bg-paper/10 p-3 text-[15px] text-paper placeholder:text-paper/40 outline-none focus:border-stamp"
          />
          <button
            onClick={() => ask()}
            disabled={busy}
            className="mt-3 w-full bg-stamp px-4 py-3 text-[15px] font-semibold text-paper transition-colors hover:bg-paper hover:text-deep disabled:opacity-50"
          >
            {busy ? "جارٍ الاقتراح…" : "اقترح عبارات ←"}
          </button>

          <div className="mt-5 border-t border-paper/20 pt-4">
            <div className="doc-label text-paper/60">READY SITUATIONS · مواقف جاهزة</div>
            <div className="mt-3 space-y-2">
              {SITUATIONS.map((s) => (
                <button
                  key={s.t}
                  onClick={() => {
                    setQ(s.t);
                    ask(s.t);
                  }}
                  className="w-full border border-paper/25 px-3 py-2.5 text-right transition-colors hover:border-stamp hover:bg-stamp/15"
                >
                  <span className="block text-[14px] font-semibold">{s.t}</span>
                  <span className="block text-[12px] text-paper/60">{s.d}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2 border-b border-ink pb-3">
            <span className="doc-label ml-auto">BEST 3 · أفضل ثلاث عبارات</span>
            <span className="num text-[12px] text-stamp">{results.length} نتيجة</span>
          </div>
          <div className="mt-4 space-y-4">
            {results.length === 0 && (
              <div className="border border-dashed border-rule p-8 text-center text-[14.5px] text-kraft">
                لا توجد عبارات مطابقة — جرّب كلمات مثل «السعر» أو «التأخير» أو «الدفع».
              </div>
            )}
            {results.map((p: Phrase, i: number) => {
              const open = openId === p.id;
              return (
                <Reveal key={p.id} delay={i * 70}>
                  <article className="border border-ink/25 bg-card">
                    <button
                      onClick={() => setOpenId(open ? null : p.id)}
                      className="flex w-full items-start gap-4 p-5 text-right"
                    >
                      <span className="num mt-1 text-[22px] font-light leading-none text-stamp">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <Tag tone="port">{p.categoryAr}</Tag>
                          <Tag>{p.toneAr}</Tag>
                          {typeof p.score === "number" && p.score > 0 && (
                            <span className="num text-[11.5px] text-stamp">مطابقة {p.score}</span>
                          )}
                        </span>
                        <span className="mt-2 block font-display text-[20px] leading-snug text-ink">{p.ar}</span>
                        <span className="mt-1 block text-[13.5px] text-kraft">{p.situationAr}</span>
                      </span>
                      <span className="mt-1 text-[13px] text-kraft">{open ? "−" : "+"}</span>
                    </button>
                    {open && (
                      <div className="border-t border-rule bg-paper2/50 p-5">
                        <div className="grid gap-5 md:grid-cols-2">
                          <div className="border-r-2 border-port pr-4">
                            <div className="flex items-center justify-between">
                              <span className="doc-label">ENGLISH · للطرف الآخر</span>
                              <span className="flex gap-1.5">
                                <CopyBtn text={p.en} label="نسخ" />
                                <button
                                  onClick={() => speak(p.en, "en-US")}
                                  className="border border-rule px-2.5 py-1 text-[11.5px] text-kraft hover:border-port hover:text-port"
                                >
                                  نطق
                                </button>
                              </span>
                            </div>
                            <p className="mt-2 text-[15.5px] leading-relaxed text-ink" dir="ltr">
                              {p.en}
                            </p>
                          </div>
                          <div className="border-r-2 border-stamp pr-4">
                            <div className="flex items-center justify-between">
                              <span className="doc-label">中文 · الصينية</span>
                              <span className="flex gap-1.5">
                                <CopyBtn text={p.zh} label="نسخ" />
                                <button
                                  onClick={() => speak(p.zh, "zh-CN")}
                                  className="border border-rule px-2.5 py-1 text-[11.5px] text-kraft hover:border-stamp hover:text-stamp"
                                >
                                  نطق
                                </button>
                              </span>
                            </div>
                            <p className="mt-2 text-[16px] leading-relaxed text-ink" dir="ltr">
                              {p.zh}
                            </p>
                          </div>
                        </div>
                        <div className="mt-4 border-t border-rule pt-3 text-[13.5px] leading-relaxed text-ink2">
                          <span className="doc-label">متى تُستخدم</span>
                          <br />
                          {p.useWhenAr}
                        </div>
                      </div>
                    )}
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>

      {/* بنك العبارات */}
      <div className="mt-14 border-t-2 border-ink pt-6">
        <div className="flex flex-wrap items-center gap-2">
          {CATS.map((c) => (
            <button
              key={c}
              onClick={() => {
                setCat(c);
                setRemote(null);
              }}
              className={`border px-3 py-1.5 text-[13px] transition-colors ${
                cat === c ? "border-port bg-port text-paper" : "border-rule text-ink2 hover:border-port"
              }`}
            >
              {c}
            </button>
          ))}
          <span className="doc-label mr-auto">{base.length} عبارة في هذا القسم</span>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="manifest min-w-[860px]">
            <thead>
              <tr>
                <th>الموقف</th>
                <th>العربية</th>
                <th>English</th>
                <th>中文</th>
                <th>النبرة</th>
              </tr>
            </thead>
            <tbody>
              {base.map((p: Phrase, i: number) => (
                <Reveal as="tr" key={p.id} delay={i * 35}>
                  <td className="text-[13px] text-kraft">{p.situationAr}</td>
                  <td className="max-w-[280px] text-[13.5px]">{p.ar}</td>
                  <td className="max-w-[260px] text-[13px] text-ink2" dir="ltr">
                    {p.en}
                  </td>
                  <td className="max-w-[260px] text-[13.5px] text-ink2" dir="ltr">
                    {p.zh}
                  </td>
                  <td className="text-[12.5px] text-kraft">{p.toneAr}</td>
                </Reveal>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
