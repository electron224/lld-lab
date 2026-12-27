# LLD Lab

[![CI](https://github.com/electron224/lld-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/electron224/lld-lab/actions/workflows/ci.yml)

An interactive Low-Level Design workbook for learning object-oriented design, SOLID principles, design patterns, concurrency, and interview problem solving in the browser. It includes 90 short lessons, 22 pattern cards, 12 coding labs in JavaScript, Java, C#, and Python, and 19 module quizzes.

**Live demo:** [lld-lab-three.vercel.app](https://lld-lab-three.vercel.app)

The LLD curriculum follows the structure of the [AlgoMaster.io Low-Level Design course](https://algomaster.io/learn/low-level-design/course-introduction): foundations, OOP, class relationships, design principles, SOLID, UML, design patterns, and an interview playbook. The concurrency track follows the topic structure of the [AlgoMaster.io Concurrency Interview roadmap](https://algomaster.io/learn/concurrency-interview/course-roadmap), with JavaScript, Java, C#, and Python examples.

![LLD Lab dashboard](docs/dashboard.png)

## Why this exists

Reading about design patterns is not the same as applying them. LLD Lab turns the course roadmap into a practice loop:

1. Read a focused lesson on the concept.
2. Review the pattern card that fixes a specific design pain.
3. Open a coding lab, implement the contract, and run automated checks in the browser.
4. Take the module quiz and revisit weak areas.

All progress is stored locally in the browser. There is no account, backend, or data collection.

> **Note:** This is an independent learning project and is not affiliated with AlgoMaster.io. The course structure and topic order are based on the AlgoMaster.io Low-Level Design and Concurrency Interview courses. Lesson explanations, diagrams, coding labs, and quiz questions are original.

## Features

- **90 focused lessons** across 19 modules, from OOP fundamentals and design patterns to the full concurrency interview track.
- **12 runnable labs in 4 languages**: 6 full LLD problems and 6 pattern drills, each with JavaScript, Java, C#, and Python starter code, language-specific examples, automated checks, and a reference solution.
- **Language-switchable lesson and pattern examples**: code snippets in lessons and all 22 Pattern Lab cards render in idiomatic JavaScript, Java, C#, or Python using the shared language selector.
- **In-browser JavaScript execution**: JavaScript runs in a Web Worker with a timeout, so an infinite loop does not freeze the page.
- **Runnable Java, C#, and Python**: Java, C#, and Python submissions compile and run through the public Wandbox service, with per-language code saved in the browser.
- **22 pattern cards** covering creational, structural, and behavioral patterns with intent, problem, solution, use cases, trade-offs, and four-language sketches.
- **19 module quizzes** with 72 questions and explanations for every answer.
- **Progress tracking**: completed lessons, solved labs, quiz scores, last position, and separate code per language persist in `localStorage`.
- **Responsive workbook UI**: blueprint-style diagrams, a desktop sidebar, a mobile navigation drawer, and a CodeMirror editor with JavaScript, Java, C#, and Python syntax highlighting.
- **Hash-based routing**: static hosting works without server rewrite rules.

## Screenshots

The coding workspace with the Parking Lot Java reference solution and all 8 checks passing:

![Design Parking Lot workspace](docs/practice.png)

The pattern reference library:

![Pattern Lab](docs/patterns.png)

## Curriculum

| Module | Lessons | Focus |
| --- | --- | --- |
| 01 Foundations | 2 | LLD interview formats, requirements, design process |
| 02 OOP Fundamentals | 5 | Classes, encapsulation, abstraction, inheritance, polymorphism |
| 03 Class Relationships | 2 | Association, aggregation, composition, dependency, realization |
| 04 Design Principles | 3 | DRY, KISS, YAGNI, coupling and cohesion, composition |
| 05 SOLID Principles | 5 | SRP, OCP, LSP, ISP, DIP |
| 06 UML Essentials | 2 | Class, sequence, and state diagrams |
| 07 Design Patterns | 4 | Creational, structural, behavioral, and pattern selection |
| 08 Interview Playbook | 2 | Machine coding, concurrency, clean code, communication |
| 09 Concurrency 101 | 6 | Concurrency versus parallelism, processes, threads, races, models |
| 10 Concurrency Across Languages | 6 | Threads, memory visibility, locks, async, channels, lightweight tasks |
| 11 Synchronization Primitives | 5 | Mutex, semaphore, condition variable, read-write lock, barrier/latch |
| 12 Concurrency Challenges | 7 | Deadlock, livelock, starvation, lost signal, spurious wakeup, leakage, priority inversion |
| 13 Locking Strategies | 5 | Granularity, reentrancy, timed locks, optimistic/pessimistic, two-phase locking |
| 14 Lock-Free Programming | 2 | Compare-and-swap and atomic operations |
| 15 Concurrency Patterns | 7 | Signaling, pools, producer-consumer, reader-writer, futures, fork-join, double-checked locking |
| 16 Synchronization Problems | 11 | FooBar, Zero/Even/Odd, FizzBuzz, H2O, readers-writers, bathroom, buffer, barber, philosophers, smokers, Santa |
| 17 Concurrency Design Problems | 7 | TTL cache, rate limiter, deferred executor, ticket booking, crawler, pub-sub, DAG scheduler |
| 18 Concurrent Data Structures | 6 | Concurrent map, blocking queue, Bloom filter, lock-free queue, priority queue, trie |
| 19 Multi-threaded Algorithms | 3 | Parallel merge sort, word frequency, concurrent BFS/DFS |

### Labs

**LLD problems:** Tic-Tac-Toe, LRU Cache, Rate Limiter, Parking Lot, Vending Machine, Splitwise.

**Pattern drills:** Factory Notification, Builder Pizza, Singleton Logger, Decorator Coffee, Strategy Payment, Observer Event Bus.

### Pattern library

22 cards across 5 creational, 7 structural, and 10 behavioral patterns. Each card explains the design pain first, then the pattern in four languages, when to use it, and its trade-offs.

## Tech stack

- [Vite 8](https://vite.dev/) and [React 19](https://react.dev/) with TypeScript 7
- Custom CSS for the workbook and blueprint visual system
- [CodeMirror 6](https://codemirror.net/) for the coding editor, with JavaScript, Java, C#, and Python language support
- `react-markdown`, `remark-gfm`, and `rehype-highlight` for lesson content
- `lucide-react` for icons
- A Web Worker for JavaScript tests and the [Wandbox API](https://wandbox.org/api/compile.json) for Java, C#, and Python tests

No UI framework, state library, or app-owned backend is used.

## Run locally

Requires Node.js `20.19+` or `22.12+`.

```bash
npm install
npm run dev
```

Open the URL printed by Vite (default `http://localhost:5173`).

```bash
npm run build     # type-check and build to dist/
npm run preview   # serve the production build locally
```

## Deploy to Vercel

The live site is deployed at [lld-lab-three.vercel.app](https://lld-lab-three.vercel.app) from the `electron6/lld-lab` Vercel project.

This is a standard Vite static site. Import the repository in Vercel and use:

- **Framework preset:** Vite
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variables:** none

You can also deploy from the command line:

```bash
npm i -g vercel
vercel
```

Because the app uses hash routing (`/#/practice/parking-lot`), no SPA rewrite configuration is required.

## Project structure

```text
src/
  App.tsx                 Hash-route shell and page routing
  components/             Sidebar, topbar, CodeMirror editor, blueprint diagram
  content/                Markdown lesson content
  data/
    lessons.ts            90 lessons, 19 modules, and quiz questions
    patterns.ts           22 pattern cards
    patternCode.ts        Java, C#, and Python pattern card sketches
    pythonLessonCode.ts   Python translations for lesson code snippets
    concurrency*.ts       concurrency lessons and multi-language code variants
    problems/             12 labs with JavaScript, Java, C#, and Python variants
  lib/
    progress.tsx          localStorage-backed progress context
    router.tsx            Minimal hash router
    runner.ts             JavaScript worker and Wandbox Java/C#/Python runner
  pages/                  Dashboard, roadmap, lesson, pattern lab, practice, quiz
  styles.css              Complete app styling
```

## Notes and limitations

- Progress and saved code are stored only in the current browser profile. Clearing site data resets them.
- Labs are design exercises focused on structure and contracts. They do not test performance, persistence, or real concurrency.
- JavaScript code executes in an isolated Web Worker, not a secure sandbox. Only run code you trust.
- Java, C#, and Python code is sent to the public Wandbox service for compilation and execution. It needs a network connection, has no API key or account, and the first run can take a few seconds. Do not submit sensitive code. Public-service availability and rate limits apply.
- The Vite production build reports a large chunk warning because CodeMirror and Markdown rendering are bundled eagerly. Splitting those routes with dynamic imports would remove the warning if needed.
