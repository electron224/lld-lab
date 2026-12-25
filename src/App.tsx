import { useEffect, useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import { Link, usePath } from "./lib/router";
import { ProgressProvider } from "./lib/progress";
import { Dashboard } from "./pages/Dashboard";
import { LessonView } from "./pages/LessonView";
import { PatternsView } from "./pages/PatternsView";
import { PracticeList } from "./pages/PracticeList";
import { ProblemView } from "./pages/ProblemView";
import { QuizCenter } from "./pages/QuizCenter";
import { QuizView } from "./pages/QuizView";
import { Roadmap } from "./pages/Roadmap";

function NotFound() {
  return (
    <div className="page">
      <div className="empty-state">
        <span className="mini-label">404</span>
        <h1>This page is not on the blueprint</h1>
        <p>The route does not match a lesson, lab, quiz, or pattern card.</p>
        <Link to="/" className="btn btn-primary">Back to overview</Link>
      </div>
    </div>
  );
}

function renderRoute(path: string) {
  if (path === "/" || path === "") return <Dashboard />;
  if (path === "/roadmap") return <Roadmap />;
  if (path === "/patterns") return <PatternsView />;
  if (path === "/practice") return <PracticeList />;
  if (path === "/quizzes") return <QuizCenter />;

  if (path.startsWith("/learn/")) {
    const lessonId = decodeURIComponent(path.slice("/learn/".length));
    return <LessonView key={lessonId} lessonId={lessonId} />;
  }
  if (path.startsWith("/patterns/")) {
    const patternId = decodeURIComponent(path.slice("/patterns/".length));
    return <PatternsView patternId={patternId} />;
  }
  if (path.startsWith("/practice/")) {
    const problemId = decodeURIComponent(path.slice("/practice/".length));
    return <ProblemView key={problemId} problemId={problemId} />;
  }
  if (path.startsWith("/quiz/")) {
    const moduleId = decodeURIComponent(path.slice("/quiz/".length));
    return <QuizView key={moduleId} moduleId={moduleId} />;
  }
  return <NotFound />;
}

export function App() {
  const path = usePath();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [path]);

  useEffect(() => {
    if (path.startsWith("/patterns/")) return;
    window.scrollTo(0, 0);
  }, [path]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <ProgressProvider>
      <div className="app-shell">
        <Sidebar path={path} open={menuOpen} onClose={() => setMenuOpen(false)} />
        {menuOpen && (
          <button
            type="button"
            className="sidebar-scrim"
            aria-label="Close course menu"
            onClick={() => setMenuOpen(false)}
          />
        )}
        <div className="app-main">
          <Topbar path={path} onMenu={() => setMenuOpen(true)} />
          <main className="app-content" id="main">
            {renderRoute(path)}
          </main>
        </div>
      </div>
    </ProgressProvider>
  );
}
