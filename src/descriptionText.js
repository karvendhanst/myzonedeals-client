// Keep the API's plain-text format. Only paired double/triple stars mean bold.
export function descriptionParts(text) {
  const parts = [];
  let offset = 0;
  for (const match of text.matchAll(/(?<!\*)(\*{2,3})([^*\n]+?)\1(?!\*)/g)) {
    if (match.index > offset)
      parts.push({ text: text.slice(offset, match.index) });
    parts.push({ text: match[2], bold: true });
    offset = match.index + match[0].length;
  }
  if (offset < text.length) parts.push({ text: text.slice(offset) });
  return parts;
}
