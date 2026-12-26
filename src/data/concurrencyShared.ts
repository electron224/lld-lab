import type { Lesson } from "../types";

export interface CodeVariants {
  java: string[];
  csharp: string[];
  javaToCsharp?: string[];
}

export interface ConcurrencyBundle {
  lessons: Lesson[];
  code: Record<string, CodeVariants>;
}

export function makeLesson(
  id: string,
  moduleId: string,
  title: string,
  summary: string,
  minutes: number,
  difficulty: Lesson["difficulty"],
  priority: Lesson["priority"],
  content: string,
  takeaways: string[]
): Lesson {
  return { id, moduleId, title, summary, minutes, difficulty, priority, content, takeaways };
}
