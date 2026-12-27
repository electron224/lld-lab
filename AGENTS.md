# AGENTS.md

Guidance for coding agents working in this repository.

## Project

LLD Lab is a static React 19 and Vite 8 TypeScript workbook for low-level design, design patterns, concurrency, and interview practice. It has 90 lessons, 22 pattern cards, 12 coding labs, and module quizzes. The four supported languages are JavaScript, Java, C#, and Python.

## Commands

- `npm install` installs dependencies.
- `npm run dev` starts the Vite development server.
- `npm run build` runs `tsc -b` and builds to `dist/`. This is the required verification command and the CI check.
- `npm run preview` serves the production build locally.
- `vercel --prod --yes` deploys the static build to the `electron6/lld-lab` Vercel project.

There is no unit-test script. Verify changes with the build, local browser checks, and the lab runner.

## Architecture

- `src/types.ts` defines shared types, including `LanguageId = "javascript" | "java" | "csharp" | "python"`.
- `src/lib/languages.ts` defines `LANGUAGE_OPTIONS`; all language selectors read this list.
- `src/lib/runner.ts` runs JavaScript in a Web Worker and Java, C#, and Python through Wandbox (`cpython-3.14.10`, `openjdk-jdk-21+35`, `mono-6.12.0.199`). It builds source by appending the language test harness.
- `src/data/lessonCode.ts` merges JavaScript, Java, C#, and Python lesson snippets. `pythonLessonCode.ts` holds Python translations and Java-block-to-Python translations.
- `src/data/patternCode.ts` merges C#/Java base sketches with `pythonPatternCode.ts`.
- `src/data/problems/index.ts` combines base JavaScript labs with Java, C#, and Python variants from `src/data/problems/translations/`.
- `src/lib/progress.tsx` loads and saves progress and per-language code in `localStorage`.
- `src/content/` contains Markdown lesson bodies imported with `?raw`; other lesson data lives in `src/data/`.

## Conventions

- Write code, comments, and documentation in normal prose. Do not use caveman-style compression in repository files.
- Follow existing TypeScript, React, and CSS patterns. Avoid unrelated refactors.
- Do not add comments unless they explain non-obvious behavior.
- Keep lab contracts identical across JavaScript, Java, C#, and Python. Use idiomatic naming per language, especially snake_case in Python, while preserving testable behavior.
- Keep Python classes at module scope because the runner appends tests to the same file. Python tests use `@test("name")`.
- Lesson prose that names supported languages should include Python too.

## Validation

- Run `npm run build` after changes.
- Data modules throw during import/build if a lab, lesson, pattern, or language variant is missing. Fix those contracts rather than bypassing the checks.
- When changing Python snippets, compile checked blocks with `python3 -m py_compile`. When changing a lab, run its Python tests locally by appending the harness semantics or testing through the app.
- Browser sessions can use `agent-browser`; start a local server with `npm run dev` when needed.

## Git and deployment

- `main` is protected: pull requests are required, the `build` CI check must pass, conversations must be resolved, and admins are enforced. Create a feature branch and open a PR.
- Do not commit `.env.local`, `.vercel/`, `dist/`, or secrets.
- Pushing to `main` does not deploy. Deploy with `vercel --prod --yes` after merge when asked.
- Security issues go through `.github/SECURITY.md`, not public issues.
