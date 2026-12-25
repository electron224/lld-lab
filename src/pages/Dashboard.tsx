import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Code2,
  Play,
  Target,
  Trophy,
} from "lucide-react";
import { BlueprintDiagram } from "../components/BlueprintDiagram";
import { lessons, modules } from "../data/lessons";
import { totalProblems, problems } from "../data/problems";
import { patterns } from "../data/patterns";
import { Link } from "../lib/router";
import { useProgress } from "../lib/progress";

export function Dashboard() {
  const { progress } = useProgress();
  const completedLessons = progress.completedLessons;
  const firstIncomplete = lessons.find((l) => !completedLessons.includes(l.id));
  const lastLesson = progress.lastLesson
    ? lessons.find((l) => l.id === progress.lastLesson)
    : undefined;
  const continueLesson =
    lastLesson && !completedLessons.includes(lastLesson.id)
      ? lastLesson
      : firstIncomplete ?? lessons[0];
  const allDone = !firstIncomplete;

  const scoreEntries = Object.values(progress.quizScores);
  const quizAverage =
    scoreEntries.length > 0
      ? Math.round(
          (scoreEntries.reduce((sum, s) => sum + s.score / s.total, 0) / scoreEntries.length) * 100
        )
      : null;

  const practicePicks = [
    ...problems.filter((p) => !progress.solvedProblems.includes(p.id)),
    ...problems.filter((p) => progress.solvedProblems.includes(p.id)),
  ].slice(0, 3);

  const dayIndex = Math.floor(Date.now() / 86400000) % patterns.length;
  const spotlight = patterns[dayIndex];

  return (
    <div className="page dashboard">
      <section className="hero">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span className="kicker-line" aria-hidden="true" />
            Interactive LLD workbook
          </div>
          <h1>
            Design software,
            <br />
            <span className="hero-accent">not just class diagrams.</span>
          </h1>
          <p className="hero-lede">
            Learn the OOP, SOLID, and pattern vocabulary interviewers listen for. Then prove it:
            write real code, run real tests, and fix real design bugs in the browser.
          </p>
          <div className="hero-actions">
            <Link to={"/learn/" + continueLesson.id} className="btn btn-primary">
              {allDone ? "Review a lesson" : lastLesson && lastLesson.id === continueLesson.id ? "Continue learning" : "Start learning"}
              <ArrowRight size={16} />
            </Link>
            <Link to="/practice" className="btn btn-ghost">
              <Code2 size={16} />
              Open practice
            </Link>
          </div>
          <dl className="hero-facts">
            <div>
              <dt>{lessons.length}</dt>
              <dd>focused lessons</dd>
            </div>
            <div>
              <dt>{totalProblems}</dt>
              <dd>runnable labs</dd>
            </div>
            <div>
              <dt>{patterns.length}</dt>
              <dd>pattern cards</dd>
            </div>
          </dl>
        </div>

        <div className="hero-blueprint">
          <div className="blueprint-head">
            <div>
              <span className="blueprint-fig">Fig. 01</span>
              <strong>Parking lot class map</strong>
            </div>
            <span className="blueprint-chip">LLD problem</span>
          </div>
          <BlueprintDiagram />
          <div className="blueprint-foot">
            <span><i className="legend-diamond filled" aria-hidden="true" /> composition &mdash; owns lifecycle</span>
            <span><i className="legend-diamond" aria-hidden="true" /> aggregation &mdash; shares lifetime</span>
            <span><i className="legend-dash" aria-hidden="true" /> dependency</span>
          </div>
        </div>
      </section>

      <section className="dash-strip" aria-label="Your progress">
        <div className="continue-card">
          <div className="continue-copy">
            <span className="mini-label">
              {lastLesson && lastLesson.id === continueLesson.id ? "Pick up where you left off" : "Next up"}
            </span>
            <h2>{continueLesson.title}</h2>
            <p>{continueLesson.summary}</p>
            <div className="continue-meta">
              <span><Clock size={14} /> {continueLesson.minutes} min</span>
              <span><BookOpen size={14} /> {continueLesson.difficulty}</span>
            </div>
          </div>
          <Link to={"/learn/" + continueLesson.id} className="round-link" aria-label={"Open " + continueLesson.title}>
            <Play size={18} />
          </Link>
        </div>

        <div className="stat-tile">
          <span className="stat-icon"><BookOpen size={17} /></span>
          <div>
            <span className="stat-label">Lessons</span>
            <strong>{completedLessons.length}<small>/{lessons.length}</small></strong>
          </div>
          <span className="stat-bar" aria-hidden="true">
            <span style={{ width: Math.round((completedLessons.length / lessons.length) * 100) + "%" }} />
          </span>
        </div>

        <div className="stat-tile">
          <span className="stat-icon"><Target size={17} /></span>
          <div>
            <span className="stat-label">Labs solved</span>
            <strong>{progress.solvedProblems.length}<small>/{totalProblems}</small></strong>
          </div>
          <span className="stat-bar" aria-hidden="true">
            <span style={{ width: Math.round((progress.solvedProblems.length / totalProblems) * 100) + "%" }} />
          </span>
        </div>

        <div className="stat-tile">
          <span className="stat-icon"><Trophy size={17} /></span>
          <div>
            <span className="stat-label">Quiz average</span>
            <strong>{quizAverage === null ? "—" : quizAverage + "%"}</strong>
          </div>
          <span className="stat-bar" aria-hidden="true">
            <span style={{ width: (quizAverage ?? 0) + "%" }} />
          </span>
        </div>
      </section>

      <section className="dash-section">
        <div className="section-head">
          <div>
            <span className="mini-label">Curriculum</span>
            <h2>Your learning path</h2>
          </div>
          <Link to="/roadmap" className="text-link">
            Full roadmap <ArrowRight size={14} />
          </Link>
        </div>
        <div className="path-grid">
          {modules.map((mod) => {
            const completed = mod.lessons.filter((l) => completedLessons.includes(l.id)).length;
            const percent = Math.round((completed / mod.lessons.length) * 100);
            const target = mod.lessons.find((l) => !completedLessons.includes(l.id)) ?? mod.lessons[0];
            const quiz = progress.quizScores[mod.id];
            return (
              <Link to={"/learn/" + target.id} key={mod.id} className="path-card">
                <div className="path-card-top">
                  <span className="path-index">{mod.index}</span>
                  {completed === mod.lessons.length ? (
                    <span className="path-done"><Check size={13} /> Done</span>
                  ) : (
                    <span className="path-count">{completed}/{mod.lessons.length}</span>
                  )}
                </div>
                <h3>{mod.title}</h3>
                <p>{mod.description}</p>
                <div className="path-card-foot">
                  <span className="path-bar" aria-hidden="true">
                    <span style={{ width: percent + "%" }} />
                  </span>
                  <span className="path-quiz">
                    {quiz ? "Quiz " + quiz.score + "/" + quiz.total : "Quiz open"}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="dash-lower">
        <div className="dash-panel">
          <div className="section-head compact">
            <div>
              <span className="mini-label">Hands-on</span>
              <h2>Practice picks</h2>
            </div>
            <Link to="/practice" className="text-link">
              All {totalProblems} labs <ArrowRight size={14} />
            </Link>
          </div>
          <div className="pick-list">
            {practicePicks.map((problem) => {
              const solved = progress.solvedProblems.includes(problem.id);
              return (
                <Link to={"/practice/" + problem.id} key={problem.id} className="pick-row">
                  <span className={"pick-status" + (solved ? " is-solved" : "")}>
                    {solved ? <Check size={14} /> : <Code2 size={14} />}
                  </span>
                  <span className="pick-main">
                    <strong>{problem.title}</strong>
                    <small>{problem.kind} · {problem.minutes} min · {problem.difficulty}</small>
                  </span>
                  <ArrowRight size={16} className="pick-arrow" />
                </Link>
              );
            })}
          </div>
        </div>

        <div className="dash-panel spotlight">
          <div className="section-head compact">
            <div>
              <span className="mini-label">Pattern spotlight</span>
              <h2>{spotlight.name}</h2>
            </div>
            <span className="category-chip">{spotlight.category}</span>
          </div>
          <p className="spotlight-intent">{spotlight.intent}</p>
          <p className="spotlight-problem">{spotlight.problem}</p>
          <Link to={"/patterns/" + spotlight.id} className="text-link">
            Open pattern card <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}
