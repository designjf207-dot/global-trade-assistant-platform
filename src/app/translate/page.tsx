import TranslateClient from "@/components/TranslateClient";
import { SectionHead } from "@/components/ui";
import { allPhrases } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function TranslatePage() {
  const phrases = await allPhrases();
  return (
    <main className="mx-auto max-w-[1400px] px-5 py-10 md:px-8">
      <SectionHead
        index="MODULE 03"
        kicker="NEGOTIATION TABLE · AR / EN / ZH"
        title="طاولة التفاوض ثنائية اللغة"
        lead="التواصل مع المورد بلغته ليس ترجمة حرفية بل تفاوض: اكتب موقفك بالعربية، فيقترح الجسر أفضل ثلاث عبارات بالإنجليزية والصينية مع نبرتها ومتى تُستخدم — ونطق صوتي لتصحّح نطقك قبل الإرسال."
      />
      <TranslateClient phrases={phrases} />
    </main>
  );
}
