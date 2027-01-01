import { useId, useLayoutEffect, useRef, useState } from "react";

export default function LimitedField({
  as: Field = "input",
  maxLength,
  ...props
}) {
  const ref = useRef(null);
  const id = useId();
  const [error, setError] = useState("");

  useLayoutEffect(() => {
    const field = ref.current;
    const limit = Number(maxLength);
    const message = `Use at most ${limit} characters.`;

    function validate() {
      const issue = field.value.length > limit ? message : "";
      field.setCustomValidity(issue);
      setError(issue);
    }

    function checkInsertion(event) {
      const { selectionStart, selectionEnd, value } = field;
      if (selectionStart == null || !event.cancelable) return;
      const raw = event.clipboardData?.getData("text/plain") ?? event.data;
      if (!raw) return;
      const text =
        Field === "textarea"
          ? raw.replace(/\r\n?/g, "\n")
          : raw.replace(/[\r\n]/g, "");
      const remaining = limit - value.length + selectionEnd - selectionStart;
      if (text.length > remaining) {
        event.preventDefault();
        setError(
          event.type === "paste" ? `Paste rejected. ${message}` : message,
        );
      }
    }

    validate();
    field.addEventListener("paste", checkInsertion);
    field.addEventListener("beforeinput", checkInsertion);
    field.addEventListener("input", validate);
    return () => {
      field.removeEventListener("paste", checkInsertion);
      field.removeEventListener("beforeinput", checkInsertion);
      field.removeEventListener("input", validate);
    };
  }, [Field, maxLength]);

  return (
    <>
      <Field
        {...props}
        ref={ref}
        // Email inputs have no selection offsets. Validate the complete value
        // after insertion so the browser never silently truncates an address.
        maxLength={props.type === "email" ? undefined : maxLength}
        aria-describedby={error ? id : undefined}
      />
      {error && (
        <small id={id} role="alert">
          {error}
        </small>
      )}
    </>
  );
}
