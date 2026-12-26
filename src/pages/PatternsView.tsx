import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { patterns } from "../data/patterns";
import { getPattern } from "../data/patterns";
import { patternCodeVariants } from "../data/patternCode";
import { LANGUAGE_OPTIONS } from "../lib/languages";
import { useProgress } from "../lib/progress";
import { navigate, Link } from "../lib/router";
import type { LanguageId } from "../types";

type Category = "All" | "Creational" | "Structural" | "Behavioral";

export function PatternsView({ patternId }: { patternId?: string }) {
  const [category, setCategory] = useState<Category>("All");
  const { progress, setLastLanguage } = useProgress();
  const language: LanguageId = progress.lastLanguage ?? "javascript";
  const selected = patternId ? getPattern(patternId) : undefined;
  const codeVariants = selected ? patternCodeVariants[selected.id] : undefined;
  const selectedCode =
    !selected
      ? ""
      : language === "javascript" || !codeVariants
        ? selected.code
        : codeVariants[language];

  const filtered = useMemo(
    () => (category === "All" ? patterns : patterns.filter((p) => p.category === category)),
    [category]
  );

  useEffect(() => {
    if (!selected) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") navigate("/patterns");
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [selected]);

  const counts = {
    All: patterns.length,
    Creational: patterns.filter((p) => p.category === "Creational").length,
    Structural: patterns.filter((p) => p.category === "Structural").length,
    Behavioral: patterns.filter((p) => p.category === "Behavioral").length,
  };

  return (
    <div className="page patterns-page">
      <header className="page-head patterns-head">
        <div>
          <span className="mini-label">Reference library</span>
          <h1>Patterns are tools, <em>not trophies.</em></h1>
          <p>
            Every card starts from the design pain, not the UML. Open one when a requirement gives
            you a reason: interchangeable rules, many listeners, optional construction, incompatible
            APIs.
          </p>
        </div>
        <div className="pattern-callout">
          <span className="callout-number">{patterns.length}</span>
          <div>
            <strong>pattern cards</strong>
            <p>Problem, idea, code, trade-offs. No pattern is free.</p>
          </div>
        </div>
      </header>

      <div className="filter-bar">
        <div className="filter-group" role="group" aria-label="Filter patterns by category">
          {(Object.keys(counts) as Category[]).map((key) => (
            <button
              key={key}
              type="button"
              className={"filter-chip" + (category === key ? " is-active" : "")}
              onClick={() => setCategory(key)}
            >
              {key} <span>{counts[key]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="pattern-grid">
        {filtered.map((pattern) => (
          <Link
            to={"/patterns/" + pattern.id}
            key={pattern.id}
            className="pattern-card"
          >
            <div className="pattern-card-top">
              <span className={"category-chip " + pattern.category.toLowerCase()}>
                {pattern.category}
              </span>
              <span className="pattern-arrow" aria-hidden="true"><ArrowRight size={16} /></span>
            </div>
            <h2>{pattern.name}</h2>
            <p className="pattern-intent">{pattern.intent}</p>
            <p className="pattern-example">{pattern.example}</p>
            <div className="pattern-card-foot">
              <span>Open card</span>
              <span className="pattern-tradeoff-count">{pattern.tradeoffs.length} trade-offs</span>
            </div>
          </Link>
        ))}
      </div>

      {selected && (
        <div className="sheet-overlay" onClick={() => navigate("/patterns")}>
          <aside
            className="pattern-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={selected.name + " pattern details"}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sheet-head">
              <div>
                <span className={"category-chip " + selected.category.toLowerCase()}>
                  {selected.category}
                </span>
                <h2>{selected.name}</h2>
                <p>{selected.intent}</p>
              </div>
              <button
                type="button"
                className="icon-btn sheet-close"
                onClick={() => navigate("/patterns")}
                aria-label="Close pattern card"
              >
                <X size={18} />
              </button>
            </div>

            <div className="sheet-body">
              <section>
                <h3>The pain</h3>
                <p>{selected.problem}</p>
              </section>
              <section>
                <h3>The idea</h3>
                <p>{selected.solution}</p>
              </section>

              <div className="sheet-split">
                <section>
                  <h3>Use it when</h3>
                  <ul className="sheet-list good">
                    {selected.whenToUse.map((item) => (
                      <li key={item}><Check size={13} /> {item}</li>
                    ))}
                  </ul>
                </section>
                <section>
                  <h3>What it costs</h3>
                  <ul className="sheet-list cost">
                    {selected.tradeoffs.map((item) => (
                      <li key={item}><span aria-hidden="true">–</span> {item}</li>
                    ))}
                  </ul>
                </section>
              </div>

              <section>
                <h3>In a real design</h3>
                <p>{selected.example}</p>
              </section>

              <section>
                <div className="pattern-code-head">
                  <h3>Sketch</h3>
                  {codeVariants && (
                    <div
                      className="example-language-tabs"
                      role="tablist"
                      aria-label="Pattern code language"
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
                  )}
                </div>
                <pre className="pattern-code"><code>{selectedCode}</code></pre>
              </section>

              <section>
                <h3>Related patterns</h3>
                <div className="related-row">
                  {selected.related.map((id) => {
                    const other = getPattern(id);
                    if (!other) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        className="related-chip"
                        onClick={() => navigate("/patterns/" + id)}
                      >
                        {other.name} <ArrowRight size={12} />
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
