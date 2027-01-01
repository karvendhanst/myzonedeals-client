import { useEffect, useId, useRef, useState } from "react";
import { Bold } from "lucide-react";
import { Schema, Slice } from "prosemirror-model";
import { EditorState } from "prosemirror-state";
import { EditorView } from "prosemirror-view";
import { baseKeymap, splitBlock, toggleMark } from "prosemirror-commands";
import { history, undo, redo } from "prosemirror-history";
import { keymap } from "prosemirror-keymap";
import { InputRule, inputRules, undoInputRule } from "prosemirror-inputrules";
import "prosemirror-view/style/prosemirror.css";
import { descriptionParts } from "./descriptionText";
import "./styles/description.css";

const limit = 1500;
const schema = new Schema({
  nodes: {
    doc: { content: "paragraph+" },
    paragraph: {
      content: "text*",
      group: "block",
      parseDOM: [{ tag: "p" }, { tag: "div" }],
      toDOM: () => ["p", 0],
    },
    text: { group: "inline" },
  },
  marks: {
    strong: {
      parseDOM: [
        { tag: "strong" },
        { tag: "b" },
        { style: "font-weight=bold" },
        { style: "font-weight=700" },
      ],
      toDOM: () => ["strong", 0],
    },
  },
});
const strong = schema.marks.strong;
const toggle = toggleMark(strong);

function parse(text) {
  return schema.node(
    "doc",
    null,
    text.split(/\r?\n/).map((line) =>
      schema.node(
        "paragraph",
        null,
        descriptionParts(line).map((part) =>
          schema.text(part.text, part.bold ? [strong.create()] : []),
        ),
      ),
    ),
  );
}

function serialize(doc) {
  const lines = [];
  doc.forEach((line) => {
    let text = "";
    line.forEach((node) => {
      text += strong.isInSet(node.marks) ? "**" + node.text + "**" : node.text;
    });
    lines.push(text);
  });
  return lines.join("\n");
}

const markRule = new InputRule(
  /(?<!\*)(\*{2,3})([^*\n]+)\1$/,
  (state, match, start, end) =>
    state.tr
      .replaceWith(start, end, schema.text(match[2], [strong.create()]))
      .removeStoredMark(strong),
);

export default function DescriptionEditor({
  defaultValue = "",
  required = false,
  onChange,
}) {
  const id = useId();
  const host = useRef(null);
  const editor = useRef(null);
  const [value, setValue] = useState(defaultValue);
  const [active, setActive] = useState(false);
  const [error, setError] = useState("");
  const change = useRef(onChange);
  useEffect(() => {
    change.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const view = new EditorView(host.current, {
      state: EditorState.create({
        doc: parse(defaultValue),
        plugins: [
          history(),
          inputRules({ rules: [markRule] }),
          keymap({
            "Mod-b": toggle,
            "Mod-z": undo,
            "Shift-Mod-z": redo,
            "Mod-y": redo,
            Backspace: undoInputRule,
            "Shift-Enter": splitBlock,
          }),
          keymap(baseKeymap),
        ],
      }),
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": id,
        "aria-required": String(required),
        "aria-describedby": id + "-status",
      },
      handlePaste(view, event) {
        const text = event.clipboardData?.getData("text/plain");
        if (!text) return false;
        if (text.length > limit) {
          setError(
            "Paste rejected. Use at most 1,500 characters including formatting.",
          );
          return true;
        }
        if (!text.includes("**") && event.clipboardData.getData("text/html"))
          return false;
        view.dispatch(
          view.state.tr
            .replaceSelection(Slice.maxOpen(parse(text).content))
            .scrollIntoView(),
        );
        return true;
      },
      dispatchTransaction(tr) {
        const next = this.state.apply(tr);
        if (tr.docChanged) {
          const text = serialize(next.doc);
          if (text.length > limit) {
            // Native typing can change the editable DOM before this transaction.
            this.updateState(this.state);
            setError("Use at most 1,500 characters including formatting.");
            return;
          }
          setError("");
          setValue(text);
          change.current?.(text);
        }
        this.updateState(next);
        const { empty, from, to, $from } = next.selection;
        setActive(
          empty
            ? !!strong.isInSet(next.storedMarks || $from.marks())
            : next.doc.rangeHasMark(from, to, strong),
        );
      },
    });
    editor.current = view;
    return () => {
      view.destroy();
      editor.current = null;
    };
  }, [defaultValue, id, required]);

  return (
    <div className="description-field">
      <div className="row">
        <span id={id} onClick={() => editor.current?.focus()}>
          Description
        </span>
        <small>
          {value.length} / {limit}
        </small>
      </div>
      <div className="description-box">
        <div className="description-tools">
          <button
            type="button"
            title="Bold (Ctrl+B or ⌘B)"
            aria-label="Bold"
            aria-pressed={active}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              const view = editor.current;
              view.focus();
              toggle(view.state, view.dispatch);
            }}
          >
            <Bold aria-hidden="true" />
          </button>
        </div>
        <div ref={host} />
        <textarea
          className="description-value"
          name="description"
          tabIndex={-1}
          aria-hidden="true"
          required={required}
          value={value.trim() ? value : ""}
          onChange={() => {}}
          onInvalid={(e) => {
            e.preventDefault();
            setError("Enter a description.");
            editor.current?.focus();
          }}
        />
      </div>
      <div id={id + "-status"}>
        {error && <small role="alert">{error}</small>}
      </div>
    </div>
  );
}
