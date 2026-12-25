import type { Problem } from "../../types";
import { ticTacToe } from "./tic-tac-toe";
import { lruCache } from "./lru-cache";
import { rateLimiter } from "./rate-limiter";
import { parkingLot } from "./parking-lot";
import { vendingMachine } from "./vending-machine";
import { splitwise } from "./splitwise";
import { singletonLogger, builderPizza, factoryNotification } from "./drills-a";
import { decoratorCoffee, strategyPayment, observerEventBus } from "./drills-b";

export const problems: Problem[] = [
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
