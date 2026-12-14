import { HomeDashboard } from "@/components/home/HomeDashboard";
import { PosterHeader } from "@/themes/PosterHeader";
import { ThemeScope } from "@/themes/ThemeScope";

export default function HomePage() {
  return (
    <ThemeScope theme="home">
      <PosterHeader theme="home" eyebrow="Learn Japanese · Kana to JLPT N1" footnote="Free · No sign-up needed">
        <p>From your first kana to JLPT N1: vocabulary, kanji and grammar, each scheduled so you review it just before you&rsquo;d forget.</p>
      </PosterHeader>
      <div className="border-t border-line">
        <HomeDashboard />
      </div>
    </ThemeScope>
  );
}
