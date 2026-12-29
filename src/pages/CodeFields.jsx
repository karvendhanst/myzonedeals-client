import { useRef, useState } from "react";
export default function CodeFields({ authenticator }) {
  const inputs = useRef([]);
  const [digits, setDigits] = useState(Array(6).fill(""));
  function focus(i) {
    inputs.current[Math.min(5, Math.max(0, i))]?.select();
  }
  function enter(index, raw) {
    const numbers = raw.replace(/\D/g, "").slice(0, 6);
    if (raw && !numbers) return;
    const next = [...digits];
    if (!numbers) {
      next[index] = "";
      setDigits(next);
      return;
    }
    const start = numbers.length === 6 ? 0 : index;
    for (let i = 0; i < numbers.length && i + start < 6; i++)
      next[start + i] = numbers[i];
    setDigits(next);
    focus(start + numbers.length);
  }
  return (
    <fieldset className="otp">
      <legend>{authenticator ? "Authenticator code" : "Six-digit code"}</legend>
      <div className="codeBoxes" dir="ltr">
        {digits.map((value, i) => (
          <input
            key={i}
            ref={(node) => {
              inputs.current[i] = node;
            }}
            aria-label={"Digit " + (i + 1) + " of 6"}
            type="text"
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            required
            pattern="[0-9]"
            value={value}
            onFocus={(e) => e.target.select()}
            onClick={(e) => e.target.select()}
            onChange={(e) => enter(i, e.target.value)}
            onPaste={(e) => {
              e.preventDefault();
              enter(i, e.clipboardData.getData("text"));
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !value && i > 0) {
                e.preventDefault();
                enter(i - 1, "");
                focus(i - 1);
              }
              if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
                e.preventDefault();
                focus(i + (e.key === "ArrowLeft" ? -1 : 1));
              }
            }}
          />
        ))}
      </div>
      <input
        type="hidden"
        name={authenticator ? "code" : "otp"}
        value={digits.join("")}
      />
    </fieldset>
  );
}
