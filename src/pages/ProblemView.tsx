import { useCallback, useEffect, useMemo, useState } from "react";
import type { LanguageId } from "../types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Circle,
  Clock,
  Eye,
  Lightbulb,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import { CodeEditor } from "../components/CodeEditor";
import { getLesson } from "../data/lessons";
import { extractTestNames, getProblem } from "../data/problems";
import { Link } from "../lib/router";
import { codeStorageKey, useProgress } from "../lib/progress";
import { runTests } from "../lib/runner";
import type { RunResult } from "../lib/runner";

const LANGUAGE_OPTIONS: { id: LanguageId; label: string }[] = [
  { id: "javascript", label: "JavaScript" },
  { id: "java", label: "Java" },
  { id: "csharp", label: "C#" },
];

export function ProblemView({ problemId }: { problemId: string }) {
  const problem = getProblem(problemId);
  const { progress, saveCode, markProblemSolved, setLastProblem, setLastLanguage } = useProgress();
  const initialLanguage: LanguageId = progress.lastLanguage ?? "javascript";

  const [language, setLanguage] = useState<LanguageId>(initialLanguage);
  const [code, setCode] = useState(() => {
    if (!problem) return "";
    return (
      progress.codeByProblem[codeStorageKey(problem.id, initialLanguage)] ??
      problem.languages[initialLanguage].starterCode
    );
  });
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [copied, setCopied] = useState(false);

  const variant = problem ? problem.languages[language] : undefined;
  const testNames = useMemo(
    () => (variant ? extractTestNames(variant.testCode) : []),
    [variant]
  );

  useEffect(() => {
    if (problem) setLastProblem(problem.id);
  }, [problem, setLastProblem]);

  useEffect(() => {
    if (!problem) return;
    const timer = window.setTimeout(() => saveCode(problem.id, language, code), 400);
    return () => window.clearTimeout(timer);
  }, [code, language, problem, saveCode]);

  const handleRun = useCallback(async () => {
    if (!problem || !variant || running) return;
    setRunning(true);
    setRunResult(null);
    const result = await runTests(code, variant.testCode, language);
    setRunResult(result);
    setRunning(false);
    if (
      !result.error &&
      result.results.length > 0 &&
      result.results.every((item) => item.passed)
    ) {
      markProblemSolved(problem.id);
    }
  }, [problem, variant, running, code, language, markProblemSolved]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        void handleRun();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleRun]);

  if (!problem || !variant) {
    return (
      <div className="page">
        <div className="empty-state">
          <h1>Lab not found</h1>
          <p>Pick a practice lab from the list.</p>
          <Link to="/practice" className="btn btn-primary">Back to practice</Link>
        </div>
      </div>
    );
  }

  const solved = progress.solvedProblems.includes(problem.id);
  const resultByName = new Map((runResult?.results ?? []).map((item) => [item.name, item]));
  const passedCount = runResult?.results.filter((item) => item.passed).length ?? 0;
  const resultTotal = runResult?.results.length ?? testNames.length;
  const allPassed =
    !!runResult && !runResult.error && resultTotal > 0 && passedCount === resultTotal;
  const relatedLesson = problem.relatedLesson ? getLesson(problem.relatedLesson) : undefined;

  const languageLabel =
    LANGUAGE_OPTIONS.find((option) => option.id === language)?.label ?? "JavaScript";
  const examples = variant.examples ?? problem.examples;

  const handleLanguageChange = (next: LanguageId) => {
    if (next === language) return;
    saveCode(problem.id, language, code);
    const nextVariant = problem.languages[next];
    setLanguage(next);
    setCode(
      progress.codeByProblem[codeStorageKey(problem.id, next)] ?? nextVariant.starterCode
    );
    setLastLanguage(next);
    setRunResult(null);
    setRevealedHints(0);
    setShowSolution(false);
    setCopied(false);
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Reset the editor to the starter code? Your current code will be replaced."
    );
    if (!confirmed) return;
    setCode(variant.starterCode);
    saveCode(problem.id, language, variant.starterCode);
    setRunResult(null);
    setRevealedHints(0);
  };

  const handleCopySolution = async () => {
    try {
      await navigator.clipboard.writeText(variant.solutionCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleLoadSolution = () => {
    const confirmed = window.confirm(
      "Replace your current editor code with the reference solution?"
    );
    if (!confirmed) return;
    setCode(variant.solutionCode);
    saveCode(problem.id, language, variant.solutionCode);
    setShowSolution(false);
    setRunResult(null);
  };

  const summaryText = !runResult
    ? testNames.length + " tests ready"
    : runResult.error
    ? "Run failed"
    : passedCount + " / " + resultTotal + " passing";

  return (
    <div className="page problem-page">
      <div className="problem-topline">
        <Link to="/practice" className="back-link">
          <ArrowLeft size={14} /> Practice
        </Link>
        <span className="dot-sep" aria-hidden="true">·</span>
        <span>{problem.category}</span>
      </div>

      <header className="problem-head">
        <div className="problem-head-main">
          <div className="problem-tags">
            <span className={"kind-tag " + (problem.kind === "LLD Problem" ? "lld" : "drill")}>
              {problem.kind}
            </span>
            <span className={"difficulty-tag " + problem.difficulty.toLowerCase()}>
              {problem.difficulty}
            </span>
            <span className={"priority-tag " + problem.priority.toLowerCase()}>
              {problem.priority} priority
            </span>
          </div>
          <h1>{problem.title}</h1>
          <p>{problem.summary}</p>
          <div className="problem-meta-line">
            <span><Clock size={14} /> {problem.minutes} min</span>
            <i aria-hidden="true" />
            <span>{problem.concepts.join(" · ")}</span>
          </div>
        </div>
        {solved && (
          <div className="solved-stamp">
            <Check size={18} />
            <span>Lab solved</span>
          </div>
        )}
      </header>

      <div className="problem-layout">
        <div className="problem-left">
          <section className="sheet-card">
            <span className="mini-label">The brief</span>
            <div className="prose compact">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{problem.description}</ReactMarkdown>
            </div>
          </section>

          <section className="sheet-card">
            <span className="mini-label">Contract</span>
            <h2>Requirements</h2>
            <ol className="requirement-list">
              {problem.requirements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </section>

          {examples && examples.length > 0 && (
            <section className="sheet-card">
              <div className="examples-head">
                <div>
                  <span className="mini-label">Walkthrough</span>
                  <h2>Examples</h2>
                </div>
                <div
                  className="example-language-tabs"
                  role="tablist"
                  aria-label="Examples language"
                >
                  {LANGUAGE_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      role="tab"
                      aria-selected={language === option.id}
                      className={
                        "example-language-tab" + (language === option.id ? " is-active" : "")
                      }
                      onClick={() => handleLanguageChange(option.id)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="example-list">
                {examples.map((example) => (
                  <div className="example-row" key={example.input}>
                    <div>
                      <span className="example-label">Given</span>
                      <code>{example.input}</code>
                    </div>
                    <ArrowRight size={15} className="example-arrow" />
                    <div>
                      <span className="example-label">Then</span>
                      <code>{example.output}</code>
                    </div>
                    {example.note && <p className="example-note">{example.note}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="sheet-card hints-card">
            <div className="hints-head">
              <div>
                <span className="mini-label">Stuck?</span>
                <h2>Hints</h2>
              </div>
              <span className="hint-count">{revealedHints}/{problem.hints.length}</span>
            </div>
            {revealedHints > 0 && (
              <ol className="hint-list">
                {problem.hints.slice(0, revealedHints).map((hint, index) => (
                  <li key={hint}>
                    <span className="hint-num">{index + 1}</span>
                    <span>{hint}</span>
                  </li>
                ))}
              </ol>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-sm hint-btn"
              onClick={() => setRevealedHints((value) => Math.min(problem.hints.length, value + 1))}
              disabled={revealedHints >= problem.hints.length}
            >
              <Lightbulb size={14} />
              {revealedHints >= problem.hints.length
                ? "All hints revealed"
                : revealedHints === 0
                ? "Reveal first hint"
                : "Reveal next hint"}
            </button>
          </section>

          {relatedLesson && (
            <Link to={"/learn/" + relatedLesson.id} className="related-lesson-card">
              <span className="mini-label">Concept refresh</span>
              <strong>{relatedLesson.title}</strong>
              <span className="text-link">Open lesson <ArrowRight size={14} /></span>
            </Link>
          )}
        </div>

        <div className="problem-right">
          <section className="editor-shell">
            <div className="editor-bar">
              <div className="language-tabs" role="tablist" aria-label="Code language">
                {LANGUAGE_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={language === option.id}
                    className={"language-tab" + (language === option.id ? " is-active" : "")}
                    onClick={() => handleLanguageChange(option.id)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <div className="editor-bar-meta">
                <div className="editor-file">
                  <span className="file-dot" aria-hidden="true" />
                  {variant.file}
                  <small>{languageLabel}</small>
                </div>
                <button
                  type="button"
                  className="editor-reset"
                  onClick={handleReset}
                  title="Reset to starter code"
                >
                  <RotateCcw size={13} /> Reset
                </button>
              </div>
            </div>
            {variant.note && <p className="editor-note">{variant.note}</p>}
            <CodeEditor
              value={code}
              onChange={setCode}
              language={language}
              minHeight={430}
              maxHeight={520}
            />
            <div className="editor-footer">
              <span className="editor-kbd">
                <kbd>⌘</kbd><kbd>Enter</kbd> to run
              </span>
              <div className="editor-footer-actions">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setShowSolution((value) => !value)}
                >
                  <Eye size={14} /> {showSolution ? "Hide solution" : "Reveal solution"}
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => void handleRun()}
                  disabled={running}
                >
                  {running ? (
                    <><span className="spinner" aria-hidden="true" /> Running</>
                  ) : (
                    <><Play size={14} /> Run tests</>
                  )}
                </button>
              </div>
            </div>
          </section>

          {showSolution && (
            <section className="solution-panel">
              <div className="solution-head">
                <div>
                  <span className="mini-label">Reference solution</span>
                  <strong>One valid design, not the only one</strong>
                </div>
                <div className="solution-actions">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => void handleCopySolution()}>
                    {copied ? "Copied" : "Copy"}
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={handleLoadSolution}>
                    Load into editor
                  </button>
                </div>
              </div>
              <pre className="solution-code"><code>{variant.solutionCode}</code></pre>
            </section>
          )}

          <section className="test-panel" aria-live="polite">
            <div className="test-head">
              <div>
                <span className="mini-label">Automated checks</span>
                <h2>Test results</h2>
              </div>
              <span
                className={
                  "test-pill" +
                  (runResult ? (allPassed ? " is-pass" : " is-fail") : "")
                }
              >
                {running ? "Running..." : summaryText}
              </span>
            </div>

            {runResult?.error && (
              <div className="run-error">
                <strong>{runResult.timedOut ? "Timed out" : "Could not finish tests"}</strong>
                <span>{runResult.error}</span>
              </div>
            )}

            {allPassed && (
              <div className="all-pass-banner">
                <span className="pass-mark"><Check size={16} /></span>
                <div>
                  <strong>All {resultTotal} tests passed.</strong>
                  <span>This lab is marked solved. Compare your design with the reference solution if you have not yet.</span>
                </div>
              </div>
            )}

            {language !== "javascript" && (
              <p className="runner-note">
                {languageLabel} tests run remotely through the public Wandbox compiler service.
                The first run can take a few seconds.
              </p>
            )}

            <div className="test-list">
              {(testNames.length > 0 ? testNames : (runResult?.results ?? []).map((item) => item.name)).map(
                (name, index) => {
                  const result = resultByName.get(name);
                  const state = running
                    ? "is-running"
                    : result
                    ? result.passed
                      ? "is-pass"
                      : "is-fail"
                    : "is-pending";
                  return (
                    <div className={"test-row " + state} key={name + index}>
                      <span className="test-icon">
                        {state === "is-pass" ? (
                          <Check size={14} strokeWidth={2.5} />
                        ) : state === "is-fail" ? (
                          <X size={14} strokeWidth={2.5} />
                        ) : state === "is-running" ? (
                          <span className="spinner dark" aria-hidden="true" />
                        ) : (
                          <Circle size={11} />
                        )}
                      </span>
                      <div className="test-body">
                        <span className="test-name">{name}</span>
                        {result && !result.passed && (
                          <span className="test-error">{result.error}</span>
                        )}
                      </div>
                      <span className="test-state">
                        {state === "is-pass"
                          ? "Pass"
                          : state === "is-fail"
                          ? "Fail"
                          : state === "is-running"
                          ? "Running"
                          : "Pending"}
                      </span>
                    </div>
                  );
                }
              )}
            </div>

            {runResult && runResult.logs.length > 0 && (
              <div className="console-logs">
                <span className="mini-label">Console output</span>
                <pre>{runResult.logs.join("\n")}</pre>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
