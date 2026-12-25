import { ArrowRight, Check, ListChecks, Trophy } from "lucide-react";
import { modules } from "../data/lessons";
import { Link } from "../lib/router";
import { useProgress } from "../lib/progress";

export function QuizCenter() {
  const { progress } = useProgress();
  const attempted = Object.keys(progress.quizScores).length;
  const totalQuestions = modules.reduce((sum, m) => sum + m.quiz.length, 0);
  const totalCorrect = Object.values(progress.quizScores).reduce((sum, s) => sum + s.score, 0);
  const totalAnswered = Object.values(progress.quizScores).reduce((sum, s) => sum + s.total, 0);
  const average = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : null;

  return (
    <div className="page quiz-center">
      <header className="page-head">
        <div>
          <span className="mini-label">Check yourself</span>
          <h1>Concept quizzes</h1>
          <p>
            One quiz per module. Every answer gets an immediate explanation, and your best score is
            saved. Aim for 4 out of 5 or better before moving to the related coding lab.
          </p>
        </div>
        <div className="quiz-overview">
          <div className="overview-stat">
            <span><ListChecks size={16} /> Questions</span>
            <strong>{totalQuestions}</strong>
          </div>
          <div className="overview-stat">
            <span><Check size={16} /> Attempted</span>
            <strong>{attempted}/{modules.length}</strong>
          </div>
          <div className="overview-stat">
            <span><Trophy size={16} /> Average</span>
            <strong>{average === null ? "—" : average + "%"}</strong>
          </div>
        </div>
      </header>

      <div className="quiz-grid">
        {modules.map((mod) => {
          const score = progress.quizScores[mod.id];
          const percent = score ? Math.round((score.score / score.total) * 100) : 0;
          return (
            <Link to={"/quiz/" + mod.id} key={mod.id} className="quiz-card">
              <div className="quiz-card-top">
                <span className="path-index">{mod.index}</span>
                <span className="category-chip">{mod.quiz.length} questions</span>
              </div>
              <h2>{mod.title}</h2>
              <p>{mod.description}</p>
              <div className="quiz-card-foot">
                {score ? (
                  <>
                    <div className="score-block">
                      <span className="score-num">{score.score}/{score.total}</span>
                      <span className="score-label">best score</span>
                    </div>
                    <span className="quiz-bar" aria-hidden="true">
                      <span style={{ width: percent + "%" }} />
                    </span>
                  </>
                ) : (
                  <span className="quiz-unattempted">Not attempted yet</span>
                )}
                <span className="quiz-go" aria-hidden="true"><ArrowRight size={16} /></span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="quiz-tip">
        <span className="tip-mark">?</span>
        <div>
          <strong>Use quizzes as a diagnostic, not a scoreboard.</strong>
          <p>
            For each question, explain why the correct answer is right and why one distractor is
            wrong. If you cannot explain the distractor, revisit the matching lesson.
          </p>
        </div>
      </div>
    </div>
  );
}
