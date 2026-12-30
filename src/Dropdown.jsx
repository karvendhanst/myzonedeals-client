import {
  Children,
  isValidElement,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import "./styles/dropdown.css";

export default function Dropdown({
  children,
  value,
  defaultValue,
  disabled,
  required,
  onChange,
  name,
  "aria-label": label,
}) {
  const id = useId();
  const trigger = useRef(null);
  const field = useRef(null);
  const menu = useRef(null);
  const typing = useRef({ text: "", time: 0 });
  const [local, setLocal] = useState(defaultValue);
  const [active, setActive] = useState(null);
  const [invalid, setInvalid] = useState(false);
  const options = Children.toArray(children)
    .filter(isValidElement)
    .map(({ props }) => {
      const text = Children.toArray(props.children).join("");
      return { text, value: String(props.value ?? text) };
    });
  const selected = Math.max(
    0,
    options.findIndex((o) => o.value === (value ?? local)),
  );
  const open = !disabled && active !== null && options.length > 0;

  useLayoutEffect(() => {
    if (!open) return;
    const button = trigger.current;
    const list = menu.current;
    let anchor;
    function position() {
      const rect = button.getBoundingClientRect();
      anchor = rect;
      const width = Math.min(Math.max(rect.width, 174), window.innerWidth - 24);
      list.style.width = width + "px";
      const below = window.innerHeight - rect.bottom - 18;
      const above = rect.top - 18;
      const flip = below < Math.min(list.scrollHeight, 272) && above > below;
      Object.assign(list.style, {
        left:
          Math.max(12, Math.min(rect.left, window.innerWidth - width - 12)) +
          "px",
        maxHeight: Math.min(272, flip ? above : below) + "px",
        top: flip ? "auto" : rect.bottom + 6 + "px",
        bottom: flip ? window.innerHeight - rect.top + 6 + "px" : "auto",
      });
    }
    function dismiss(event) {
      if (event.type === "scroll") {
        const rect = button.getBoundingClientRect();
        if (rect.top === anchor.top && rect.left === anchor.left) return;
      }
      if (!button.contains(event.target) && !list.contains(event.target))
        setActive(null);
    }
    position();
    window.addEventListener("resize", position);
    document.addEventListener("scroll", dismiss, true);
    document.addEventListener("pointerdown", dismiss, true);
    document.addEventListener("focusin", dismiss);
    return () => {
      window.removeEventListener("resize", position);
      document.removeEventListener("scroll", dismiss, true);
      document.removeEventListener("pointerdown", dismiss, true);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open, options.length]);

  useLayoutEffect(() => {
    if (open)
      menu.current.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function choose(index) {
    setActive(null);
    trigger.current.focus({ preventScroll: true });
    if (field.current.selectedIndex === index || !options[index]) return;
    // Let the original form handlers receive a real change event, including on dependent fields.
    field.current.selectedIndex = index;
    field.current.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function navigate(event) {
    const { key } = event;
    if (!options.length || event.ctrlKey || event.metaKey) return;
    if (key === "Tab") {
      setActive(null);
      return;
    }
    if (key === "Escape" && open) {
      event.stopPropagation();
      setActive(null);
    } else if (key === "Enter" || key === " ") {
      if (open) choose(active);
      else setActive(selected);
    } else if (key === "ArrowDown" || key === "ArrowUp") {
      const step = key === "ArrowDown" ? 1 : -1;
      setActive(
        open ? (active + step + options.length) % options.length : selected,
      );
    } else if (key === "Home" || key === "End") {
      setActive(key === "Home" ? 0 : options.length - 1);
    } else if (key.length === 1 && !event.altKey) {
      const now = Date.now();
      const prefix = now - typing.current.time < 700 ? typing.current.text : "";
      const text = prefix + key.toLowerCase();
      typing.current = { text, time: now };
      const match = options.findIndex((o) =>
        o.text.toLowerCase().startsWith(text),
      );
      if (match >= 0) setActive(match);
    } else return;
    event.preventDefault();
  }

  return (
    <>
      <button
        type="button"
        ref={trigger}
        id={id + "-trigger"}
        className="dropdown-trigger"
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-activedescendant={open ? id + "-" + active : undefined}
        aria-required={required}
        aria-invalid={invalid}
        disabled={disabled}
        onKeyDown={navigate}
        onClick={() => setActive(open ? null : selected)}
      >
        <span>{options[selected]?.text}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      <select
        hidden
        tabIndex={-1}
        ref={field}
        name={name}
        required={required}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        onInvalid={(event) => {
          event.preventDefault();
          setInvalid(true);
          if (event.target.form.querySelector(":invalid") === event.target)
            trigger.current.focus();
        }}
        onChange={(event) => {
          setLocal(event.target.value);
          setInvalid(false);
          onChange?.(event);
        }}
      >
        {children}
      </select>
      {invalid && <small role="alert">Please choose an option.</small>}
      {open &&
        createPortal(
          <div
            id={id}
            ref={menu}
            className="dropdown-menu"
            role="listbox"
            aria-labelledby={id + "-trigger"}
            onMouseDown={(event) => event.preventDefault()}
          >
            {options.map((option, index) => (
              <div
                key={option.value}
                role="option"
                id={id + "-" + index}
                aria-selected={index === selected}
                data-active={index === active}
                onClick={() => choose(index)}
              >
                {option.text}
                {index === selected && <Check aria-hidden="true" />}
              </div>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
