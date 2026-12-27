import { useEffect, useRef } from "react";
import { basicSetup } from "codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { java } from "@codemirror/lang-java";
import { csharp } from "@replit/codemirror-lang-csharp";
import { python } from "@codemirror/lang-python";
import { Compartment } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";
import { keymap } from "@codemirror/view";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import type { LanguageSupport } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import type { LanguageId } from "../types";

function languageExtension(language: LanguageId): LanguageSupport {
  if (language === "java") return java();
  if (language === "csharp") return csharp();
  if (language === "python") return python();
  return javascript();
}

const editorTheme = EditorView.theme(
  {
    "&": {
      backgroundColor: "#0a1424",
      color: "#e6edf7",
      fontSize: "13.5px",
      height: "100%",
    },
    ".cm-scroller": {
      fontFamily: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
      lineHeight: "1.65",
      padding: "14px 0",
    },
    ".cm-content": {
      caretColor: "#ffb38f",
      padding: "0 8px",
    },
    ".cm-gutters": {
      backgroundColor: "#0a1424",
      color: "#4e6484",
      border: "none",
      paddingLeft: "8px",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "transparent",
      color: "#9fb3d1",
    },
    ".cm-activeLine": {
      backgroundColor: "rgba(111, 146, 255, 0.08)",
    },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection": {
      backgroundColor: "rgba(79, 124, 255, 0.35)",
    },
    ".cm-cursor, .cm-dropCursor": {
      borderLeftColor: "#ffb38f",
      borderLeftWidth: "2px",
    },
    ".cm-matchingBracket": {
      backgroundColor: "rgba(122, 162, 255, 0.22)",
      outline: "1px solid rgba(122, 162, 255, 0.5)",
    },
    ".cm-tooltip": {
      backgroundColor: "#13233d",
      border: "1px solid #2b446b",
      color: "#e6edf7",
    },
    ".cm-selectionMatch": {
      backgroundColor: "rgba(255, 179, 143, 0.2)",
    },
    ".cm-foldPlaceholder": {
      backgroundColor: "#1a2f50",
      border: "none",
      color: "#9fb3d1",
    },
  },
  { dark: true }
);

const highlightStyle = HighlightStyle.define([
  { tag: tags.keyword, color: "#8ab4ff" },
  { tag: [tags.string, tags.special(tags.string)], color: "#f6c177" },
  { tag: [tags.number, tags.bool, tags.null], color: "#ff9e7a" },
  { tag: tags.comment, color: "#7285a1", fontStyle: "italic" },
  {
    tag: [tags.function(tags.variableName), tags.definition(tags.variableName)],
    color: "#8be9c7",
  },
  { tag: [tags.className, tags.typeName], color: "#c9a7ff" },
  { tag: tags.propertyName, color: "#d6e2f5" },
  { tag: tags.variableName, color: "#e6edf7" },
  { tag: [tags.operator, tags.punctuation], color: "#9fb3d1" },
  { tag: tags.self, color: "#ffb38f" },
]);

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: LanguageId;
  readOnly?: boolean;
  minHeight?: number;
  maxHeight?: number;
  ariaLabel?: string;
}

export function CodeEditor({
  value,
  onChange,
  language = "javascript",
  readOnly = false,
  minHeight = 420,
  maxHeight,
  ariaLabel = "Code editor",
}: CodeEditorProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const languageCompartment = useRef(new Compartment()).current;
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!hostRef.current) return;
    const view = new EditorView({
      parent: hostRef.current,
      doc: value,
      extensions: [
        basicSetup,
        languageCompartment.of(languageExtension(language)),
        editorTheme,
        syntaxHighlighting(highlightStyle),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ "aria-label": ariaLabel }),
        EditorView.editable.of(!readOnly),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
        keymap.of([indentWithTab]),
      ],
    });
    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // The editor is created once; external value and readOnly changes are synced below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: languageCompartment.reconfigure(languageExtension(language)),
    });
  }, [language, languageCompartment]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: [],
    });
  }, [readOnly]);

  return (
    <div
      ref={hostRef}
      className="code-editor"
      style={{ minHeight, maxHeight, height: maxHeight ? maxHeight : undefined }}
    />
  );
}
