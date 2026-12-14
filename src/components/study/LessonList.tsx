"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { JlptLevel } from "@/content/types";
import { indexLessons, lessonHref } from "@/study/lessonIndex";
import { lessonStatus, type LessonSection, type LessonStatus } from "@/study/lessons";
import { useStudyData } from "./useStudyData";

export interface LessonPreview {
  number: number;
  /** The words or kanji it teaches. */
  labels: string[];
}

const statusText: Record<LessonStatus, string> = { new: "", started: "Started", done: "Learned" };

/** Every Lesson of one JLPT Level, marked with the Learner's progress. */
export function LessonList({ section, level, lessons }: { section: LessonSection; level: JlptLevel; lessons: LessonPreview[] }) {
  const { data } = useStudyData();
  const statuses = useMemo(() => {
    if (!data) return null;
    return new Map(indexLessons(data.index, section, level).map((l) => [l.number, lessonStatus(l, data.states)]));
  }, [data, section, level]);
  const next = statuses ? lessons.find((l) => statuses.get(l.number) !== "done")?.number : undefined;

  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {lessons.map((l) => {
        const status = statuses?.get(l.number) ?? "new";
        const isNext = l.number === next;
        return (
          <li key={l.number}>
            <Link
              href={lessonHref({ section, level, number: l.number })}
              className={`flex h-full flex-col rounded-2xl border bg-paper-raised p-4 transition-colors hover:border-accent ${
                isNext ? "border-accent ring-1 ring-accent" : "border-line"
              } ${status === "done" ? "opacity-75" : ""}`}
            >
              <span className="flex items-center justify-between text-sm">
                <span className="font-semibold">Lesson {l.number}</span>
                <span className={`text-xs font-medium ${status === "done" ? "text-good" : "text-accent"}`}>
                  {isNext ? (status === "started" ? "Continue here" : "Next") : statusText[status]}
                </span>
              </span>
              <span lang="ja" className="mt-2 font-jp text-lg leading-relaxed">
                {l.labels.join("・")}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
