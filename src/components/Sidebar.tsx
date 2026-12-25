import {
  Boxes,
  Code2,
  LayoutDashboard,
  ListChecks,
  Map,
  RotateCcw,
  X,
} from "lucide-react";
import { modules } from "../data/lessons";
import { totalProblems } from "../data/problems";
import { Link } from "../lib/router";
import { useProgress } from "../lib/progress";

const navItems = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/roadmap", label: "Roadmap", icon: Map },
  { to: "/patterns", label: "Pattern Lab", icon: Boxes },
  { to: "/practice", label: "Practice", icon: Code2 },
  { to: "/quizzes", label: "Quizzes", icon: ListChecks },
];

export function overallProgress(progress: { completedLessons: string[]; solvedProblems: string[] }) {
  const totalUnits = modules.reduce((sum, m) => sum + m.lessons.length, 0) + totalProblems;
  const done = progress.completedLessons.length + progress.solvedProblems.length;
  return Math.min(100, Math.round((done / totalUnits) * 100));
}

interface SidebarProps {
  path: string;
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ path, open, onClose }: SidebarProps) {
  const { progress, resetProgress } = useProgress();
  const percent = overallProgress(progress);
  const doneLessons = progress.completedLessons.length;

  const handleReset = () => {
    const confirmed = window.confirm(
      "Reset all saved progress, quiz scores, and code drafts? This cannot be undone."
    );
    if (confirmed) resetProgress();
  };

  return (
    <aside className={"sidebar" + (open ? " is-open" : "")} aria-label="Course navigation">
      <div className="sidebar-head">
        <Link to="/" className="brand" onClick={onClose}>
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <i />
          </span>
          <span className="brand-text">
            <strong>LLD Lab</strong>
            <small>low-level design</small>
          </span>
        </Link>
        <button className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu">
          <X size={18} />
        </button>
      </div>

      <nav className="side-nav" aria-label="Main">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.to === "/" ? path === "/" : path === item.to || path.startsWith(item.to + "/");
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={"side-link" + (active ? " is-active" : "")}
            >
              <Icon size={17} strokeWidth={1.9} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="side-section">
        <div className="side-label">Course modules</div>
        <div className="side-modules">
          {modules.map((mod) => {
            const completed = mod.lessons.filter((l) =>
              progress.completedLessons.includes(l.id)
            ).length;
            const targetLesson = mod.lessons.find(
              (l) => !progress.completedLessons.includes(l.id)
            ) ?? mod.lessons[0];
            const activeModule =
              path.startsWith("/learn/") &&
              mod.lessons.some((l) => path === "/learn/" + l.id);
            const activeQuiz = path === "/quiz/" + mod.id;
            return (
              <Link
                key={mod.id}
                to={activeQuiz ? "/quiz/" + mod.id : "/learn/" + targetLesson.id}
                onClick={onClose}
                className={
                  "side-module" + (activeModule || activeQuiz ? " is-active" : "")
                }
              >
                <span className="side-module-index">{mod.index}</span>
                <span className="side-module-body">
                  <span className="side-module-name">{mod.short}</span>
                  <span className="side-module-bar" aria-hidden="true">
                    <span style={{ width: Math.round((completed / mod.lessons.length) * 100) + "%" }} />
                  </span>
                </span>
                <span className="side-module-count">
                  {completed}/{mod.lessons.length}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="sidebar-foot">
        <div className="side-progress">
          <div className="side-progress-top">
            <span>Overall progress</span>
            <strong>{percent}%</strong>
          </div>
          <div className="side-progress-track" aria-hidden="true">
            <span style={{ width: percent + "%" }} />
          </div>
          <p>
            {doneLessons} of {modules.reduce((sum, m) => sum + m.lessons.length, 0)} lessons complete
          </p>
        </div>
        <button className="side-reset" onClick={handleReset} type="button">
          <RotateCcw size={13} />
          Reset progress
        </button>
      </div>
    </aside>
  );
}
