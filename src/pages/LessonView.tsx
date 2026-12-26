import { useEffect, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { ArrowLeft, ArrowRight, Check, Clock, ListChecks } from "lucide-react";
import { getLesson, getModule, lessons, modules } from "../data/lessons";
import { lessonCodeVariants, localizeLessonContent } from "../data/lessonCode";
import { LANGUAGE_OPTIONS } from "../lib/languages";
import { Link } from "../lib/router";
import { useProgress } from "../lib/progress";
import type { LanguageId } from "../types";

const TOTAL_LESSONS = modules.reduce((sum, m) => sum + m.lessons.length, 0);

export function LessonView({ lessonId }: { lessonId: string }) {
  const { progress, markLessonComplete, setLastLesson, setLastLanguage } = useProgress();
  const lesson = getLesson(lessonId);
  const mod = lesson ? getModule(lesson.moduleId) : undefined;
  const language: LanguageId = progress.lastLanguage ?? "javascript";
  const variants = lesson ? lessonCodeVariants[lesson.id] : undefined;
  const localizedContent = useMemo(
    () => (lesson ? localizeLessonContent(lesson.content, language, variants) : ""),
    [lesson, language, variants]
  );

  useEffect(() => {
    if (lesson) setLastLesson(lesson.id);
  }, [lesson, setLastLesson]);

  if (!lesson || !mod) {
    return (
      <div className="page">
        <div className="empty-state">
          <h1>Lesson not found</h1>
          <p>That lesson does not exist. Pick a topic from the roadmap.</p>
          <Link to="/roadmap" className="btn btn-primary">Back to roadmap</Link>
        </div>
      </div>
    );
  }

  const index = lessons.findIndex((l) => l.id === lesson.id);
  const prev = index > 0 ? lessons[index - 1] : undefined;
  const next = index < lessons.length - 1 ? lessons[index + 1] : undefined;
  const done = progress.completedLessons.includes(lesson.id);
  const modDone = mod.lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
  const quiz = progress.quizScores[mod.id];
  const lessonNumber = mod.lessons.findIndex((l) => l.id === lesson.id) + 1;
  const hasCodeExamples =
    !!variants && (variants.java.length > 0 || (variants.javaToCsharp?.length ?? 0) > 0);

  return (
    <div className="page lesson-page">
      <div className="lesson-grid">
        <article className="lesson-article">
          <div className="lesson-topline">
            <Link to="/roadmap" className="back-link">
              <ArrowLeft size={14} /> Roadmap
            </Link>
            <span className="dot-sep" aria-hidden="true">·</span>
            <span>Module {mod.index} · {mod.short}</span>
          </div>

          <header className="lesson-head">
            <div className="lesson-index" aria-hidden="true">
              {String(lessonNumber).padStart(2, "0")}
            </div>
            <div>
              <h1>{lesson.title}</h1>
              <p className="lesson-summary">{lesson.summary}</p>
              <div className="lesson-meta">
                <span><Clock size={14} /> {lesson.minutes} min read</span>
                <span className="meta-divider" aria-hidden="true" />
                <span>{lesson.difficulty}</span>
                <span className="meta-divider" aria-hidden="true" />
                <span className={"priority-text " + lesson.priority.toLowerCase()}>
                  {lesson.priority} priority
                </span>
              </div>
            </div>
          </header>

          {hasCodeExamples && (
            <div className="lesson-code-bar">
              <span className="mini-label">Code examples</span>
              <div
                className="example-language-tabs"
                role="tablist"
                aria-label="Lesson code language"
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
                    onClick={() => setLastLanguage(option.id)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="prose">
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
              {localizedContent}
            </ReactMarkdown>
          </div>

          <div className="lesson-complete-row">
            <button
              type="button"
              className={"btn " + (done ? "btn-done" : "btn-primary")}
              onClick={() => markLessonComplete(lesson.id, !done)}
            >
              <Check size={16} />
              {done ? "Lesson completed — click to undo" : "Mark lesson complete"}
            </button>
            <span className="complete-hint">
              {progress.completedLessons.length}/{TOTAL_LESSONS} lessons complete
            </span>
          </div>

          <nav className="lesson-nav" aria-label="Lesson navigation">
            {prev ? (
              <Link to={"/learn/" + prev.id} className="lesson-nav-card prev">
                <span><ArrowLeft size={14} /> Previous</span>
                <strong>{prev.title}</strong>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link to={"/learn/" + next.id} className="lesson-nav-card next">
                <span>Next <ArrowRight size={14} /></span>
                <strong>{next.title}</strong>
              </Link>
            ) : (
              <Link to="/practice" className="lesson-nav-card next">
                <span>Next step <ArrowRight size={14} /></span>
                <strong>Practice room</strong>
              </Link>
            )}
          </nav>
        </article>

        <aside className="lesson-rail">
          <div className="rail-card">
            <span className="mini-label">Remember this</span>
            <ul className="takeaway-list">
              {lesson.takeaways.map((item) => (
                <li key={item}>
                  <span className="takeaway-mark"><Check size={11} /></span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rail-card">
            <div className="rail-card-head">
              <span className="mini-label">Module {mod.index}</span>
              <strong>{mod.title}</strong>
            </div>
            <div className="bar" aria-hidden="true">
              <span style={{ width: Math.round((modDone / mod.lessons.length) * 100) + "%" }} />
            </div>
            <p className="rail-note">{modDone} of {mod.lessons.length} lessons complete</p>
            <ul className="rail-lessons">
              {mod.lessons.map((l) => {
                const active = l.id === lesson.id;
                const complete = progress.completedLessons.includes(l.id);
                return (
                  <li key={l.id}>
                    <Link to={"/learn/" + l.id} className={"rail-lesson" + (active ? " is-active" : "")}>
                      <span className={"rail-dot" + (complete ? " is-done" : "")}>
                        {complete && <Check size={9} />}
                      </span>
                      {l.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rail-card quiz-rail">
            <span className="rail-quiz-icon"><ListChecks size={18} /></span>
            <div>
              <strong>Check your understanding</strong>
              <p>{mod.quiz.length} questions on {mod.short.toLowerCase()}.</p>
            </div>
            <Link to={"/quiz/" + mod.id} className="text-link">
              {quiz ? "Retake quiz (" + quiz.score + "/" + quiz.total + ")" : "Start module quiz"}
              <ArrowRight size={14} />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
