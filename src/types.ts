export type Difficulty = "Beginner" | "Intermediate" | "Advanced";
export type Priority = "High" | "Medium" | "Low";
export type LanguageId = "javascript" | "java" | "csharp" | "python";

export interface Example {
  input: string;
  output: string;
  note?: string;
}

export interface CodeVariant {
  file: string;
  starterCode: string;
  testCode: string;
  solutionCode: string;
  note?: string;
  examples?: Example[];
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  summary: string;
  minutes: number;
  difficulty: Difficulty;
  priority: Priority;
  content: string;
  takeaways: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface Module {
  id: string;
  index: string;
  title: string;
  short: string;
  description: string;
  lessons: Lesson[];
  quiz: QuizQuestion[];
}

export interface TestCase {
  name: string;
}

export interface ProblemSource {
  id: string;
  title: string;
  kind: "LLD Problem" | "Pattern Drill";
  category: string;
  difficulty: Difficulty;
  priority: Priority;
  minutes: number;
  summary: string;
  description: string;
  requirements: string[];
  examples?: Example[];
  hints: string[];
  concepts: string[];
  starterCode: string;
  testCode: string;
  solutionCode: string;
  relatedLesson?: string;
}

export interface Problem extends ProblemSource {
  languages: Record<LanguageId, CodeVariant>;
}

export interface Pattern {
  id: string;
  name: string;
  category: "Creational" | "Structural" | "Behavioral";
  intent: string;
  problem: string;
  solution: string;
  whenToUse: string[];
  tradeoffs: string[];
  example: string;
  code: string;
  related: string[];
}
