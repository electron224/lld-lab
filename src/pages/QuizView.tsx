import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { getModule, modules } from "../data/lessons";
import { Link } from "../lib/router";
import { useProgress } from "../lib/progress";

const LETTERS = ["A", "B", "C", "D", "E"];

export function QuizView({ moduleId }: { moduleId: string }) {
  const mod = getModule(moduleId);
  const { progress, setQuizScore } = useProgress();
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    mod ? mod.quiz.map(() => null) : []
  );
  const [finished, setFinished] = useState(false);

  if (!mod) {
    return (
      <div className="page">
        <div className="empty-state">
          <h1>Quiz not found</h1>
          <p>Choose a module quiz from the quiz center.</p>
          <Link to="/quizzes" className="btn btn-primary">Back to quizzes</Link>
        </div>
      </div>
    );
  }

  const total = mod.quiz.length;
  const question = mod.quiz[current];
  const selected = answers[current];
  const answered = selected !== null && selected !== undefined;
  const isLast = current === total - 1;
  const score = mod.quiz.reduce(
    (sum, q, index) => sum + (answers[index] === q.answer ? 1 : 0),
    0
  );
  const modIndex = modules.findIndex((m) => m.id === mod.id);
  const nextModule = modules[modIndex + 1];
  const best = progress.quizScores[mod.id];

  const choose = (optionIndex: number) => {
    if (answered) return;
    setAnswers((prev) => prev.map((value, index) => (index === current ? optionIndex : value)));
  };

  const advance = () => {
    if (!answered) return;
    if (isLast) {
      setQuizScore(mod.id, score, total);
      setFinished(true);
    } else {
      setCurrent((value) => value + 1);
    }
  };

  const retake = () => {
    setAnswers(mod.quiz.map(() => null));
    setCurrent(0);
    setFinished(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (finished) {
    const percent = Math.round((score / total) * 100);
    const headline =
      percent >= 80 ? "Strong pass." : percent >= 50 ? "Close — tighten the gaps." : "Worth a review pass.";
    const note =
      percent >= 80
        ? "You can explain the concepts, not just recognize them. Move on to the practice lab."
        : percent >= 50
        ? "Re-read the explanations for the questions you missed, then retake the quiz."
        : "Open the module lessons with your notes, then come back and retake. Aim for 4/5.";

    return (
      <div className="page quiz-page">
        <Link to="/quizzes" className="back-link">
          <ArrowLeft size={14} /> All quizzes
        </Link>
        <div className="result-card">
          <div className="result-top">
            <div className="result-score">
              <span className="mini-label">Quiz result</span>
              <strong>{score}<small>/{total}</small></strong>
            </div>
            <div className="result-copy">
              <span className="result-percent">{percent}%</span>
              <h1>{headline}</h1>
              <p>{note}</p>
              {best && (
                <span className="result-best">Saved best: {best.score}/{best.total}</span>
              )}
            </div>
          </div>

          <div className="result-review">
            <h2>Review</h2>
            {mod.quiz.map((q, index) => {
              const userAnswer = answers[index];
              const correct = userAnswer === q.answer;
              return (
                <div className={"review-row" + (correct ? " is-correct" : " is-wrong")} key={q.id}>
                  <span className="review-mark">
                    {correct ? <Check size={14} /> : <X size={14} />}
                  </span>
                  <div>
                    <strong>{index + 1}. {q.question}</strong>
                    <p>
                      Your answer: {userAnswer !== null && userAnswer !== undefined ? q.options[userAnswer] : "No answer"}
                      {!correct && (
                        <> · Correct: {q.options[q.answer]}</>
                      )}
                    </p>
                    <p className="review-explain">{q.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="result-actions">
            <button type="button" className="btn btn-ghost" onClick={retake}>
              <RotateCcw size={15} /> Retake quiz
            </button>
            <Link to={"/learn/" + mod.lessons[0].id} className="btn btn-ghost">
              Revisit lessons
            </Link>
            {nextModule ? (
              <Link to={"/quiz/" + nextModule.id} className="btn btn-primary">
                Next: {nextModule.short} <ArrowRight size={15} />
              </Link>
            ) : (
              <Link to="/practice" className="btn btn-primary">
                Go to practice <ArrowRight size={15} />
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page quiz-page">
      <div className="quiz-head">
        <Link to="/quizzes" className="back-link">
          <ArrowLeft size={14} /> All quizzes
        </Link>
        <div className="quiz-head-row">
          <div>
            <span className="mini-label">Module {mod.index} quiz</span>
            <h1>{mod.title}</h1>
          </div>
          <span className="quiz-counter">
            Question <strong>{current + 1}</strong> of {total}
          </span>
        </div>
        <div className="quiz-progress" aria-hidden="true">
          {mod.quiz.map((q, index) => {
            const answer = answers[index];
            let state = "";
            if (answer !== null && answer !== undefined) {
              state = answer === q.answer ? " is-correct" : " is-wrong";
            } else if (index === current) {
              state = " is-current";
            }
            return <span key={q.id} className={"quiz-seg" + state} />;
          })}
        </div>
      </div>

      <div className="question-card">
        <span className="question-type">Multiple choice</span>
        <h2>{question.question}</h2>
        <div className="option-list">
          {question.options.map((option, index) => {
            let state = "";
            if (answered) {
              if (index === question.answer) state = " is-correct";
              else if (index === selected) state = " is-wrong";
              else state = " is-muted";
            }
            return (
              <button
                type="button"
                key={option}
                className={"option-btn" + state}
                onClick={() => choose(index)}
                disabled={answered}
                aria-pressed={selected === index}
              >
                <span className="option-letter">{LETTERS[index]}</span>
                <span className="option-text">{option}</span>
                {answered && index === question.answer && (
                  <Check size={17} className="option-icon" />
                )}
                {answered && index === selected && index !== question.answer && (
                  <X size={17} className="option-icon" />
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className={"quiz-feedback" + (selected === question.answer ? " is-correct" : " is-wrong")}>
            <strong>{selected === question.answer ? "Correct." : "Not quite."}</strong>
            <span>{question.explanation}</span>
          </div>
        )}

        <div className="question-foot">
          <span className="question-hint">
            {answered ? "Explanation unlocked. Move on when ready." : "Pick the best answer."}
          </span>
          <button
            type="button"
            className="btn btn-primary"
            onClick={advance}
            disabled={!answered}
          >
            {isLast ? "See results" : "Next question"} <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
