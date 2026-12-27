import type { CodeVariant } from "../../../types";
import { javaLldA } from "./java-lld-a";
import { javaLldB } from "./java-lld-b";
import { javaDrills } from "./java-drills";
import { csharpLldA } from "./csharp-lld-a";
import { csharpLldB } from "./csharp-lld-b";
import { csharpDrills } from "./csharp-drills";
import { pythonLldA } from "./python-lld-a";
import { pythonLldB } from "./python-lld-b";
import { pythonDrills } from "./python-drills";
import { javaExamples, csharpExamples, pythonExamples } from "./examples";

export const javaVariants: Record<string, CodeVariant> = {
  ...javaLldA,
  ...javaLldB,
  ...javaDrills,
};

export const csharpVariants: Record<string, CodeVariant> = {
  ...csharpLldA,
  ...csharpLldB,
  ...csharpDrills,
};

export const pythonVariants: Record<string, CodeVariant> = {
  ...pythonLldA,
  ...pythonLldB,
  ...pythonDrills,
};

export const languageVariants: Record<
  string,
  { java: CodeVariant; csharp: CodeVariant; python: CodeVariant }
> = {};

for (const id of Object.keys(javaVariants)) {
  const java = javaVariants[id];
  const csharp = csharpVariants[id];
  const python = pythonVariants[id];
  if (!csharp) {
    throw new Error("Missing C# variant for problem: " + id);
  }
  if (!python) {
    throw new Error("Missing Python variant for problem: " + id);
  }
  if (!javaExamples[id] || !csharpExamples[id] || !pythonExamples[id]) {
    throw new Error("Missing Java/C#/Python examples for problem: " + id);
  }
  languageVariants[id] = {
    java: { ...java, examples: javaExamples[id] },
    csharp: { ...csharp, examples: csharpExamples[id] },
    python: { ...python, examples: pythonExamples[id] },
  };
}

for (const id of Object.keys(csharpVariants)) {
  if (!languageVariants[id]) {
    throw new Error("Missing Java variant for problem: " + id);
  }
}

for (const id of Object.keys(pythonVariants)) {
  if (!languageVariants[id]) {
    throw new Error("Missing Java variant for Python problem: " + id);
  }
}
