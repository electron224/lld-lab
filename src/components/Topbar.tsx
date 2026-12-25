import { Menu } from "lucide-react";
import { modules } from "../data/lessons";
import { getPattern } from "../data/patterns";
import { getProblem } from "../data/problems";
import { Link } from "../lib/router";
import { useProgress } from "../lib/progress";
import { overallProgress } from "./Sidebar";

interface TopbarProps {
  path: string;
  onMenu: () => void;
}

function breadcrumbFor(path: string): { section: string; current: string; to: string } {
  if (path === "/") return { section: "LLD Lab", current: "Overview", to: "/" };
  if (path === "/roadmap") return { section: "LLD Lab", current: "Roadmap", to: "/roadmap" };
  if (path === "/patterns") return { section: "Reference", current: "Pattern Lab", to: "/patterns" };
  if (path.startsWith("/patterns/")) {
    const patternId = path.slice("/patterns/".length);
    const pattern = getPattern(patternId);
    return { section: "Pattern Lab", current: pattern?.name ?? "Pattern", to: "/patterns" };
  }
  if (path === "/practice") return { section: "Hands-on", current: "Practice", to: "/practice" };
  if (path === "/quizzes") return { section: "Check yourself", current: "Quizzes", to: "/quizzes" };
  if (path.startsWith("/learn/")) {
    const lessonId = path.slice("/learn/".length);
    for (const mod of modules) {
      const found = mod.lessons.find((l) => l.id === lessonId);
      if (found) return { section: mod.short, current: found.title, to: "/roadmap" };
    }
  }
  if (path.startsWith("/practice/")) {
    const problemId = path.slice("/practice/".length);
    const problem = getProblem(problemId);
    return { section: "Practice", current: problem?.title ?? "Problem", to: "/practice" };
  }
  if (path.startsWith("/quiz/")) {
    const moduleId = path.slice("/quiz/".length);
    const mod = modules.find((m) => m.id === moduleId);
    return { section: "Quizzes", current: mod ? mod.title : "Quiz", to: "/quizzes" };
  }
  return { section: "LLD Lab", current: "Overview", to: "/" };
}

export function Topbar({ path, onMenu }: TopbarProps) {
  const { progress } = useProgress();
  const percent = overallProgress(progress);
  const crumb = breadcrumbFor(path);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open course menu">
          <Menu size={19} />
        </button>
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to={crumb.to} className="crumb-section">
            {crumb.section}
          </Link>
          <span className="crumb-sep" aria-hidden="true">/</span>
          <span className="crumb-current">{crumb.current}</span>
        </nav>
      </div>
      <div className="topbar-right">
        <span className="topbar-saved">
          <span className="saved-dot" aria-hidden="true" />
          Saved locally
        </span>
        <span className="topbar-progress" title="Overall course progress">
          <span className="topbar-progress-track" aria-hidden="true">
            <span style={{ width: percent + "%" }} />
          </span>
          <strong>{percent}%</strong>
        </span>
      </div>
    </header>
  );
}
