"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { fetchCardIndex, fetchGrammar, fetchKanji, fetchVocab } from "@/content/client";
import { jlptLevels } from "@/content/types";
import { lessonHref, levelHref, nextLessonRef, parseLevel } from "@/study/lessonIndex";
import { itemsPerLesson, lessonId, type Lesson, type LessonItem, type LessonSection } from "@/study/lessons";
import { themes } from "@/themes/themes";
import { LessonSession } from "./LessonSession";

interface Loaded {
  lesson: Lesson;
  nextHref: string | null;
  kanjiPages: string[];
}

/** /vocab/lesson?level=n5&n=3: the Lesson is chosen in the browser, so one static page serves them all. */
export function LessonFromUrl({ section }: { section: LessonSection }) {
  const params = useSearchParams();
  const level = parseLevel(params.get("level") ?? "");
  const number = Number(params.get("n"));
  const valid = level !== null && Number.isInteger(number) && number >= 1;
  const [loaded, setLoaded] = useState<Loaded | "missing" | null>(null);

  useEffect(() => {
    if (!valid) return;
    let live = true;
    (async () => {
      const load: Record<LessonSection, () => Promise<LessonItem[]>> = {
        vocab: () => fetchVocab(level),
        kanji: () => fetchKanji(level),
        grammar: () => fetchGrammar(level),
      };
      const [index, all] = await Promise.all([fetchCardIndex(), load[section]()]);
      const size = itemsPerLesson(section);
      const items = all.slice((number - 1) * size, number * size);
      if (!live) return;
      if (!items.length) return setLoaded("missing");
      const next = nextLessonRef(index, section, level, number);
      setLoaded({
        lesson: { id: lessonId(section, level, number), section, level, number, items },
        nextHref: next && lessonHref(next),
        kanjiPages: jlptLevels.flatMap((l) => [...index.kanji[l]]),
      });
    })().catch(() => live && setLoaded("missing"));
    return () => {
      live = false;
    };
  }, [section, level, number, valid]);

  const t = themes[section];
  const header = (
    <PageHeader
      theme={section}
      width="max-w-xl"
      eyebrow={
        <Link href={level ? levelHref(section, level) : `/${section}`} className="hover:text-ink">
          {t.title} <span lang="ja">{t.titleJa}</span>
          {level && ` · ${level}`}
        </Link>
      }
      title={valid ? `Lesson ${number}` : "Lesson"}
    />
  );

  if (!valid || loaded === "missing") {
    return (
      <>
        {header}
        <p className="mx-auto max-w-xl px-4 py-8 sm:px-0">
          There&apos;s no such Lesson.{" "}
          <Link href={`/${section}`} className="font-medium text-accent hover:underline">
            See all {t.title} Lessons
          </Link>
        </p>
      </>
    );
  }

  return (
    <>
      {header}
      {loaded ? (
        <LessonSession
          key={loaded.lesson.id}
          lesson={loaded.lesson}
          levelHref={levelHref(section, loaded.lesson.level)}
          nextHref={loaded.nextHref}
          kanjiPages={loaded.kanjiPages}
        />
      ) : (
        <p className="py-16 text-center text-ink-soft">Loading the Lesson…</p>
      )}
    </>
  );
}
