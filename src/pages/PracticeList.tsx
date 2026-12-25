import { useMemo, useState } from "react";
import { ArrowRight, Check, Clock, Code2, Play } from "lucide-react";
import { problems, totalProblems, extractTestNames } from "../data/problems";
import { Link } from "../lib/router";
import { useProgress } from "../lib/progress";

type KindFilter = "All" | "LLD Problem" | "Pattern Drill";
type DifficultyFilter = "All" | "Beginner" | "Intermediate" | "Advanced";

export function PracticeList() {
  const { progress } = useProgress();
  const [kind, setKind] = useState<KindFilter>("All");
  const [difficulty, setDifficulty] = useState<DifficultyFilter>("All");

  const filtered = useMemo(
    () =>
      problems.filter(
        (p) =>
          (kind === "All" || p.kind === kind) &&
          (difficulty === "All" || p.difficulty === difficulty)
      ),
    [kind, difficulty]
  );

  const solved = progress.solvedProblems.length;
  const percent = Math.round((solved / totalProblems) * 100);
  const lldCount = problems.filter((p) => p.kind === "LLD Problem").length;
  const drillCount = problems.filter((p) => p.kind === "Pattern Drill").length;

  return (
    <div className="page practice-list">
      <header className="page-head">
        <div>
          <span className="mini-label">Hands-on track</span>
          <h1>Practice room</h1>
          <p>
            Each lab gives you a contract, a starter skeleton, and a hidden test suite. Write the
            code in your browser, run the tests, and read the failures until everything passes.
          </p>
        </div>
        <div className="practice-progress-card">
          <div className="practice-progress-top">
            <span className="mini-label">Labs solved</span>
            <strong>{solved}/{totalProblems}</strong>
          </div>
          <div className="bar" aria-hidden="true">
            <span style={{ width: percent + "%" }} />
          </div>
          <p>{percent === 100 ? "Every lab passing. Go teach it to someone." : percent > 0 ? "Keep going — failures are data." : "Start with a pattern drill if you are warming up."}</p>
        </div>
      </header>

      <div className="filter-bar">
        <div className="filter-group" role="group" aria-label="Filter by lab type">
          {([
            { value: "All", label: "All labs", count: problems.length },
            { value: "LLD Problem", label: "LLD problems", count: lldCount },
            { value: "Pattern Drill", label: "Pattern drills", count: drillCount },
          ] as { value: KindFilter; label: string; count: number }[]).map((option) => (
            <button
              key={option.value}
              type="button"
              className={"filter-chip" + (kind === option.value ? " is-active" : "")}
              onClick={() => setKind(option.value)}
            >
              {option.label} <span>{option.count}</span>
            </button>
          ))}
        </div>
        <div className="filter-group difficulty-group" role="group" aria-label="Filter by difficulty">
          {(["All", "Beginner", "Intermediate", "Advanced"] as DifficultyFilter[]).map((level) => (
            <button
              key={level}
              type="button"
              className={"filter-chip small" + (difficulty === level ? " is-active" : "")}
              onClick={() => setDifficulty(level)}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div className="problem-grid">
        {filtered.map((problem) => {
          const isSolved = progress.solvedProblems.includes(problem.id);
          const testCount = extractTestNames(problem.testCode).length;
          return (
            <Link
              to={"/practice/" + problem.id}
              key={problem.id}
              className={"problem-card" + (isSolved ? " is-solved" : "")}
            >
              <div className="problem-card-top">
                <span className={"kind-tag " + (problem.kind === "LLD Problem" ? "lld" : "drill")}>
                  {problem.kind === "LLD Problem" ? <Code2 size={12} /> : <Play size={12} />}
                  {problem.kind}
                </span>
                <span className={"difficulty-tag " + problem.difficulty.toLowerCase()}>
                  {problem.difficulty}
                </span>
              </div>
              <h2>{problem.title}</h2>
              <p>{problem.summary}</p>
              <div className="concept-row">
                {problem.concepts.slice(0, 3).map((concept) => (
                  <span key={concept}>{concept}</span>
                ))}
              </div>
              <div className="problem-card-foot">
                <span className="problem-meta">
                  <Clock size={13} /> {problem.minutes} min
                  <i aria-hidden="true" />
                  {testCount} tests
                </span>
                {isSolved ? (
                  <span className="solved-badge"><Check size={13} /> Solved</span>
                ) : (
                  <span className="open-badge">
                    Open lab <ArrowRight size={14} />
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state compact">
          <h2>No labs match those filters</h2>
          <p>Clear the difficulty filter or switch back to all labs.</p>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setKind("All");
              setDifficulty("All");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
