# Contributing to LLD Lab

Thanks for helping improve LLD Lab. This project is a static React and Vite workbook for learning low-level design, design patterns, concurrency, and interview problem solving.

## Ways to contribute

- Fix mistakes or unclear explanations in lessons, diagrams, quizzes, or pattern cards.
- Improve lab contracts, examples, tests, or reference solutions.
- Add or improve JavaScript, Java, C#, or Python translations.
- Report security issues privately through [GitHub Security Advisories](https://github.com/electron224/lld-lab/security/advisories/new) instead of opening a public issue.

## Local setup

Requirements:

- Node.js `20.19+` or `22.12+`
- npm
- Python 3 for validating Python lab translations locally (the app itself runs Python through Wandbox)

```bash
npm install
npm run dev
```

Open the URL printed by Vite (default `http://localhost:5173`).

Run the production type-check and build before opening a pull request:

```bash
npm run build
```

There is no separate unit-test script. Verify behavior with `npm run build`, the local browser, and the lab runner.

## Project layout

- `src/data/lessons.ts` and `src/content/` hold lessons and module quiz questions.
- `src/data/patterns.ts`, `src/data/patternCode.ts`, and `src/data/pythonPatternCode.ts` hold pattern cards and their JavaScript, Java, C#, and Python sketches.
- `src/data/concurrencyPart*.ts` and `src/data/concurrencyPatterns.ts` hold concurrency lessons.
- `src/data/lessonCode.ts` and `src/data/pythonLessonCode.ts` hold lesson code translations.
- `src/data/problems/` holds the 12 coding labs. Base JavaScript content lives beside its problem file; Java, C#, and Python variants live under `src/data/problems/translations/`.
- `src/lib/runner.ts` executes JavaScript in a Web Worker and Java, C#, and Python through the public Wandbox API.
- `src/lib/languages.ts` defines the shared language selector options.

## Adding or editing content

Keep prose direct and accurate. Prefer short paragraphs, concrete examples, and terminology that matches the rest of the workbook. Do not claim behavior that the tests or implementation do not verify.

When changing a lesson code block, update the matching JavaScript, Java, C#, and Python variants so switching languages stays consistent. When changing a lab contract, update all four language variants and their examples, tests, and reference solutions together.

Python variants use snake_case methods and idiomatic Python while keeping the same behavioral contract as the other languages. Python tests use the `@test("name")` decorator from the appended runner harness. Keep top-level classes at module scope so the appended harness can access them.

The app validates that every lesson and lab has matching language variants at startup and during `npm run build`. Missing or mismatched entries fail the build.

## Before submitting a pull request

1. Keep the change focused and avoid unrelated refactors.
2. Run `npm run build`.
3. Open the affected pages in the browser and check the language switcher, examples, and lab controls.
4. Run any changed lab tests in the browser. For Python variants, Wandbox must be reachable, and the first run can take a few seconds.
5. Confirm that no secrets, tokens, local environment files, or generated artifacts are staged.

The repository uses protected `main`: changes land through a pull request, and the required CI `build` check must pass before merge. Do not commit `.env.local`, `.vercel/`, or `dist/`.

## Code style

- Follow the existing TypeScript, React, and CSS style.
- Do not add comments unless they clarify non-obvious behavior.
- Use the shared models in `src/types.ts` instead of duplicating language or problem types.
- Keep UI changes consistent with the existing workbook and blueprint visual system.

## Reporting bugs and suggestions

Open a GitHub issue with the page or lab, expected behavior, actual behavior, and reproduction steps. Include the selected language when the issue is language-specific.
