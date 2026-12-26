import { Check, Clock, ListChecks } from "lucide-react";
import { lessons, modules } from "../data/lessons";
import { Link } from "../lib/router";
import { useProgress } from "../lib/progress";

export function Roadmap() {
  const { progress, markLessonComplete } = useProgress();
  const totalLessons = modules.reduce((sum, m) => sum + m.lessons.length, 0);
  const completedCount = progress.completedLessons.length;
  const percent = Math.round((completedCount / totalLessons) * 100);

  return (
    <div className="page roadmap">
      <header className="page-head">
        <div>
          <span className="mini-label">Full curriculum</span>
          <h1>The LLD roadmap</h1>
          <p>
            {modules.length} modules that build on each other: concepts first, then patterns and
            concurrency, then real design problems. Complete lessons to track your path; quizzes and
            labs live beside each module.
          </p>
        </div>
        <div className="roadmap-summary">
          <div className="roadmap-ring" style={{ ["--pct" as string]: percent + "%" }}>
            <span>{percent}%</span>
          </div>
          <div>
            <strong>{completedCount} / {totalLessons}</strong>
            <small>lessons complete</small>
          </div>
        </div>
      </header>

      <div className="roadmap-legend">
        <span><i className="legend-dot high" /> High interview priority</span>
        <span><i className="legend-dot medium" /> Medium priority</span>
        <span><i className="legend-dot low" /> Low priority</span>
      </div>

      <div className="roadmap-list">
        {modules.map((mod) => {
          const done = mod.lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
          const quiz = progress.quizScores[mod.id];
          const modPercent = Math.round((done / mod.lessons.length) * 100);
          return (
            <section className="module-block" key={mod.id}>
              <div className="module-head">
                <div className="module-number">{mod.index}</div>
                <div className="module-title">
                  <h2>{mod.title}</h2>
                  <p>{mod.description}</p>
                </div>
                <div className="module-progress">
                  <span className="mini-label">{done}/{mod.lessons.length} lessons</span>
                  <div className="bar" aria-hidden="true">
                    <span style={{ width: modPercent + "%" }} />
                  </div>
                </div>
              </div>

              <div className="lesson-list">
                {mod.lessons.map((lesson) => {
                  const isDone = progress.completedLessons.includes(lesson.id);
                  return (
                    <div className="lesson-row" key={lesson.id}>
                      <button
                        type="button"
                        className={"check-btn" + (isDone ? " is-done" : "")}
                        aria-label={(isDone ? "Mark incomplete: " : "Mark complete: ") + lesson.title}
                        aria-pressed={isDone}
                        onClick={() => markLessonComplete(lesson.id, !isDone)}
                      >
                        {isDone && <Check size={14} strokeWidth={2.5} />}
                      </button>
                      <Link to={"/learn/" + lesson.id} className="lesson-row-main">
                        <strong>{lesson.title}</strong>
                        <span>{lesson.summary}</span>
                      </Link>
                      <div className="lesson-row-meta">
                        <span className={"priority-tag " + lesson.priority.toLowerCase()}>
                          {lesson.priority}
                        </span>
                        <span className="meta-pill"><Clock size={13} /> {lesson.minutes} min</span>
                        <span className="meta-pill hide-sm">{lesson.difficulty}</span>
                      </div>
                    </div>
                  );
                })}
                <div className="lesson-row quiz-row">
                  <span className="check-btn quiz-mark">
                    <ListChecks size={14} />
                  </span>
                  <Link to={"/quiz/" + mod.id} className="lesson-row-main">
                    <strong>Quiz: {mod.title}</strong>
                    <span>{mod.quiz.length} questions · immediate explanations · best score saved</span>
                  </Link>
                  <div className="lesson-row-meta">
                    {quiz ? (
                      <span className="score-tag">{quiz.score}/{quiz.total}</span>
                    ) : (
                      <span className="meta-pill">Not attempted</span>
                    )}
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <div className="roadmap-cta">
        <div>
          <span className="mini-label">Ready to build?</span>
          <h2>Take the concepts into the practice room.</h2>
          <p>Twelve runnable labs, from pattern drills to full LLD problems with automated tests.</p>
        </div>
        <Link to="/practice" className="btn btn-primary">
          Open practice
        </Link>
      </div>
    </div>
  );
}
