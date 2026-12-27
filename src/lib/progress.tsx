import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { LanguageId } from "../types";

const STORAGE_KEY = "lld-lab-progress-v1";

export function codeStorageKey(problemId: string, language: LanguageId): string {
  return language === "javascript" ? problemId : problemId + ":" + language;
}

export interface QuizScore {
  score: number;
  total: number;
}

export interface ProgressState {
  completedLessons: string[];
  solvedProblems: string[];
  quizScores: Record<string, QuizScore>;
  codeByProblem: Record<string, string>;
  lastLesson?: string;
  lastProblem?: string;
  lastLanguage?: LanguageId;
}

const EMPTY_STATE: ProgressState = {
  completedLessons: [],
  solvedProblems: [],
  quizScores: {},
  codeByProblem: {},
};

function loadProgress(): ProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      solvedProblems: Array.isArray(parsed.solvedProblems) ? parsed.solvedProblems : [],
      quizScores: parsed.quizScores && typeof parsed.quizScores === "object" ? parsed.quizScores : {},
      codeByProblem: parsed.codeByProblem && typeof parsed.codeByProblem === "object" ? parsed.codeByProblem : {},
      lastLesson: typeof parsed.lastLesson === "string" ? parsed.lastLesson : undefined,
      lastProblem: typeof parsed.lastProblem === "string" ? parsed.lastProblem : undefined,
      lastLanguage:
        parsed.lastLanguage === "javascript" ||
        parsed.lastLanguage === "java" ||
        parsed.lastLanguage === "csharp" ||
        parsed.lastLanguage === "python"
          ? parsed.lastLanguage
          : undefined,
    };
  } catch {
    return EMPTY_STATE;
  }
}

interface ProgressContextValue {
  progress: ProgressState;
  markLessonComplete: (lessonId: string, complete: boolean) => void;
  markProblemSolved: (problemId: string) => void;
  setQuizScore: (moduleId: string, score: number, total: number) => void;
  saveCode: (problemId: string, language: LanguageId, code: string) => void;
  setLastLesson: (lessonId: string) => void;
  setLastProblem: (problemId: string) => void;
  setLastLanguage: (language: LanguageId) => void;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Storage can be unavailable in private browsing; progress still works for the session.
    }
  }, [progress]);

  const markLessonComplete = useCallback((lessonId: string, complete: boolean) => {
    setProgress((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      if (complete === exists) return prev;
      return {
        ...prev,
        completedLessons: complete
          ? [...prev.completedLessons, lessonId]
          : prev.completedLessons.filter((id) => id !== lessonId),
      };
    });
  }, []);

  const markProblemSolved = useCallback((problemId: string) => {
    setProgress((prev) => ({
      ...prev,
      solvedProblems: prev.solvedProblems.includes(problemId)
        ? prev.solvedProblems
        : [...prev.solvedProblems, problemId],
    }));
  }, []);

  const setQuizScore = useCallback((moduleId: string, score: number, total: number) => {
    setProgress((prev) => {
      const existing = prev.quizScores[moduleId];
      if (existing && existing.score / existing.total >= score / total) return prev;
      return { ...prev, quizScores: { ...prev.quizScores, [moduleId]: { score, total } } };
    });
  }, []);

  const saveCode = useCallback((problemId: string, language: LanguageId, code: string) => {
    const key = codeStorageKey(problemId, language);
    setProgress((prev) => {
      if (prev.codeByProblem[key] === code) return prev;
      return {
        ...prev,
        codeByProblem: { ...prev.codeByProblem, [key]: code },
      };
    });
  }, []);

  const setLastLesson = useCallback((lessonId: string) => {
    setProgress((prev) => (prev.lastLesson === lessonId ? prev : { ...prev, lastLesson: lessonId }));
  }, []);

  const setLastProblem = useCallback((problemId: string) => {
    setProgress((prev) => (prev.lastProblem === problemId ? prev : { ...prev, lastProblem: problemId }));
  }, []);

  const setLastLanguage = useCallback((language: LanguageId) => {
    setProgress((prev) => (prev.lastLanguage === language ? prev : { ...prev, lastLanguage: language }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(EMPTY_STATE);
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      markLessonComplete,
      markProblemSolved,
      setQuizScore,
      saveCode,
      setLastLesson,
      setLastProblem,
      setLastLanguage,
      resetProgress,
    }),
    [
      progress,
      markLessonComplete,
      markProblemSolved,
      setQuizScore,
      saveCode,
      setLastLesson,
      setLastProblem,
      setLastLanguage,
      resetProgress,
    ]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error("useProgress must be used inside ProgressProvider");
  return context;
}
