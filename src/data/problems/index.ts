import type { Problem, ProblemSource } from "../../types";
import { ticTacToe } from "./tic-tac-toe";
import { lruCache } from "./lru-cache";
import { rateLimiter } from "./rate-limiter";
import { parkingLot } from "./parking-lot";
import { vendingMachine } from "./vending-machine";
import { splitwise } from "./splitwise";
import { singletonLogger, builderPizza, factoryNotification } from "./drills-a";
import { decoratorCoffee, strategyPayment, observerEventBus } from "./drills-b";
import { languageVariants } from "./translations";

const sources: ProblemSource[] = [
  ticTacToe,
  lruCache,
  rateLimiter,
  parkingLot,
  vendingMachine,
  splitwise,
  factoryNotification,
  builderPizza,
  singletonLogger,
  decoratorCoffee,
  strategyPayment,
  observerEventBus,
];

function withLanguages(problem: ProblemSource): Problem {
  const translated = languageVariants[problem.id];
  if (!translated) {
    throw new Error("Missing language variants for problem: " + problem.id);
  }
  return {
    ...problem,
    languages: {
      javascript: {
        file: "solution.js",
        starterCode: problem.starterCode,
        testCode: problem.testCode,
        solutionCode: problem.solutionCode,
        examples: problem.examples,
      },
      java: translated.java,
      csharp: translated.csharp,
      python: translated.python,
    },
  };
}

export const problems: Problem[] = sources.map(withLanguages);

export const totalProblems = problems.length;

export function getProblem(id: string): Problem | undefined {
  return problems.find((p) => p.id === id);
}

export function extractTestNames(testCode: string): string[] {
  const names: string[] = [];
  const regex = /test\(\s*["'`]([^"'`]+)["'`]/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(testCode)) !== null) {
    names.push(match[1]);
  }
  return names;
}
