import { descriptionParts } from "./descriptionText";
import "./styles/description.css";

function inline(text) {
  return descriptionParts(text).map(({ text, bold }, i) =>
    bold ? <strong key={i}>{text}</strong> : text,
  );
}

export default function Description({ text, compact = false }) {
  if (!text?.trim()) return null;
  if (compact) return <p className="description-text">{inline(text)}</p>;
  const blocks = [];
  let list;
  for (const line of text.trim().split(/\r?\n/)) {
    const content = line.trim();
    if (!content) continue;
    const bullet = content.match(/^[-*•]\s+(.+)/);
    if (bullet) {
      if (!list) {
        list = [];
        blocks.push(list);
      }
      list.push(bullet[1]);
    } else {
      list = null;
      blocks.push(content);
    }
  }
  return (
    <div className="description-text">
      {blocks.map((block, i) =>
        Array.isArray(block) ? (
          <ul key={i}>
            {block.map((item, j) => (
              <li key={j}>{inline(item)}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{inline(block)}</p>
        ),
      )}
    </div>
  );
}
