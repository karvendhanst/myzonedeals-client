import { memo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import "../styles/neighbourhood.css";

const stops = [
  {
    x: 300,
    y: 180,
    color: "#007969",
    hint: "Shop discounts and seasonal offers",
  },
  {
    x: 140,
    y: 100,
    color: "#305db5",
    hint: "Homes, rooms and commercial spaces",
  },
  {
    x: 460,
    y: 100,
    color: "#7545b4",
    hint: "Workshops, exhibitions and shows",
  },
  { x: 140, y: 260, color: "#b04d20", hint: "Furniture, electronics and more" },
  {
    x: 460,
    y: 260,
    color: "#086884",
    hint: "Repairs, lessons and local experts",
  },
];
const series = (length, render) => Array.from({ length }, (_, i) => render(i));

// Each block has the same diamond footprint, with its centre at the local origin.
function Block({ children, park = false }) {
  return (
    <g>
      <path d="M-129 3 0 -61 129 3 129 8 0 72 -129 8Z" fill="var(--curb)" />
      <path
        d="M-129 3 0 -61 129 3 0 67Z"
        fill={park ? "var(--grass)" : "var(--walk)"}
      />
      {children}
    </g>
  );
}
function Tree({ x, y, size = 1 }) {
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + size + ")"}>
      <ellipse cx="5" rx="13" ry="5" fill="#051f3c" opacity=".2" />
      <path d="M0 0V-18" stroke="#674d49" strokeWidth="3" />
      <path
        d="M-10 -16Q-10 -35 0 -37Q10 -35 10 -16Q10 -7 0 -7Q-10 -7 -10 -16"
        fill="var(--leaves)"
      />
      <path
        d="M0 -37Q10 -35 10 -16Q10 -7 0 -7Q5 -12 0 -37"
        fill="#064541"
        opacity=".42"
      />
      <path
        d="M-6 -18Q-6 -28 -2 -31"
        stroke="#ccf895"
        opacity=".5"
        strokeWidth="2"
        fill="none"
      />
    </g>
  );
}
function Building({
  x = 0,
  y = 0,
  w = 45,
  h = 46,
  accent = "#f39961",
  shop = false,
}) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <path
        d={`M${-w} 0 l${w} ${w / 2} ${w + 26} ${-w / 2 - 10} -${w} ${-w / 2}Z`}
        fill="#142745"
        opacity=".22"
      />
      {[1, -1].map((side) => (
        <g key={side} transform={`matrix(${side} -.5 0 1 0 ${w / 2})`}>
          <rect
            y={-h}
            width={w}
            height={h}
            fill={side === 1 ? "var(--side)" : "var(--face)"}
          />
          <rect y={-h} width={w} height="6" fill={accent} />
          {shop ? (
            <>
              <rect
                x="4"
                y={-h + 10}
                width={w - 8}
                height={h - 14}
                fill="var(--glass)"
              />
              {series(4, (i) => (
                <rect
                  key={i}
                  x={6 + (i * (w - 10)) / 4}
                  y={-h + 14}
                  width={(w - 20) / 4}
                  height={h - 20}
                  fill={i === 0 ? "#ffe9aa" : "var(--display)"}
                />
              ))}
              {series(8, (i) => (
                <g
                  key={i}
                  fill={i % 2 ? accent : "#fff4de"}
                  transform={`translate(${(w * i) / 8},${-h + 7})`}
                >
                  <path d={`M0 0h${w / 8}v10h${-w / 8}Z`} />
                  <rect
                    y="9"
                    width={w / 8}
                    height="4"
                    fill="#111c41"
                    opacity=".2"
                  />
                </g>
              ))}
            </>
          ) : (
            series(Math.floor((h - 6) / 13), (j) => (
              <g key={j}>
                {series(3, (i) => (
                  <rect
                    key={i}
                    x={4 + (i * (w - 5)) / 3}
                    y={-h + 9 + j * 13}
                    width={(w - 13) / 3}
                    height="7"
                    fill={
                      (i + j + side + 1) % 4 === 0
                        ? "var(--lit)"
                        : "var(--glass)"
                    }
                  />
                ))}
              </g>
            ))
          )}
        </g>
      ))}
      <path
        d={`M${-w} ${-h}l${w} ${-w / 2} ${w} ${w / 2} ${-w} ${w / 2}Z`}
        fill="var(--roof)"
        stroke="var(--ridge)"
        strokeWidth="2"
      />
      <path
        d={`M${-w * 0.65} ${-h}l${w * 0.65} ${-w * 0.32} ${w * 0.65} ${w * 0.32} ${-w * 0.65} ${w * 0.32}Z`}
        fill={accent}
        opacity=".58"
      />
    </g>
  );
}
function Garden() {
  return (
    <Block park>
      <path d="M-100 0H100M0 -50V52" stroke="var(--walk)" strokeWidth="9" />
      <ellipse
        rx="33"
        ry="17"
        fill="#45bdcf"
        stroke="var(--ridge)"
        strokeWidth="4"
      />
      <ellipse rx="20" ry="9" fill="none" stroke="#aff9ff" strokeWidth="2" />
      <path
        d="M-13 0 Q-10 -36 0 0 Q10 -36 13 0M0 0V-25"
        fill="none"
        stroke="#defcff"
        strokeWidth="2"
      />
      <Tree x={-70} y={-7} />
      <Tree x={60} y={10} />
      <Tree x={37} y={25} size={0.7} />
    </Block>
  );
}
function Stage() {
  return (
    <Block park>
      <ellipse rx="65" ry="33" fill="var(--walk)" />
      <path d="M-54 -7V-39L0 -65L54 -39V-7Z" fill="#7543aa" />
      {series(8, (i) => (
        <path
          key={i}
          d={`M${i * 12 - 42} -9V${-27 - ((i * 7) % 19)}`}
          stroke={i % 2 ? "#eea4ff" : "#6ee7f9"}
          strokeWidth="6"
        />
      ))}
      <path d="M-56 -7H56L0 20Z" fill="#caa6ff" />
      <path d="M-56 -7L0 20L56 -7V1L0 28L-56 1Z" fill="#533979" />
      <Tree x={-76} y={8} />
      <Tree x={72} y={12} />
    </Block>
  );
}
function District({ index }) {
  switch (index) {
    case 0:
      return (
        <Block>
          <Tree x={74} y={-3} />
          <Building shop w={66} h={53} accent="#e95544" />
          <Tree x={-75} y={10} />
          <Tree x={50} y={32} size={0.75} />
        </Block>
      );
    case 1:
      return (
        <Block>
          <Building x={-25} w={42} h={64} accent="#5383dc" />
          <Building x={35} y={6} w={38} h={42} accent="#699bfc" />
          <Tree x={-67} y={13} />
          <Tree x={-19} y={36} size={0.7} />
        </Block>
      );
    case 2:
      return <Stage />;
    case 3:
      return (
        <Block>
          <Building shop w={37} x={-32} h={36} accent="#de7331" />
          <Building shop w={42} x={30} y={5} h={45} accent="#ffae37" />
          <Tree x={-77} y={10} />
          <Tree x={5} y={39} size={0.7} />
        </Block>
      );
    default:
      return (
        <Block>
          <Tree x={-73} y={-6} />
          <Building w={52} h={64} accent="#22bdc5" />
          <Tree x={60} y={16} />
          <Tree x={-40} y={32} size={0.8} />
        </Block>
      );
  }
}
const Streets = memo(function Streets() {
  return (
    <svg
      viewBox="0 0 600 360"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="streets"
    >
      <rect width="600" height="360" fill="var(--street)" />
      {series(7, (i) => (
        <path
          key={i}
          d={`M-20 ${i * 160 - 380}l640 320 M-20 ${i * 160 - 60}l640 -320`}
          stroke="var(--stripe)"
          strokeDasharray="9 7"
          strokeWidth="1.6"
        />
      ))}
      <g transform="translate(300 20)">
        <Garden />
      </g>
      {[-20, 620].map((x) => (
        <g key={x} transform={`translate(${x} 180)`}>
          <Garden />
        </g>
      ))}
      {stops.map((s, i) => (
        <g key={i} transform={`translate(${s.x} ${s.y})`}>
          <District index={i} />
        </g>
      ))}
      <g transform="translate(300 340)">
        <Garden />
      </g>
      {[-20, 620].map((x) => (
        <g key={x}>
          {[20, 340].map((y) => (
            <g key={y} transform={`translate(${x} ${y})`}>
              <Block>
                <Building w={50} h={54} />
              </Block>
            </g>
          ))}
        </g>
      ))}
      {[
        [68, 216],
        [292, 256],
        [493, 164],
        [364, 132],
        [251, 125],
        [59, 300],
        [425, 358],
      ].map(([x, y], i) => (
        <g
          key={x}
          transform={`translate(${x} ${y}) rotate(${i % 2 ? 26 : -26})`}
        >
          <rect x="-11" y="-3" width="22" height="10" rx="3" fill="#0c1b3380" />
          <rect
            x="-11"
            y="-5"
            width="22"
            height="9"
            rx="3"
            fill={["#fff1cb", "#fb845b", "#43ddd4"][i % 3]}
          />
          <rect x="-7" y="-4" width="12" height="7" rx="2" fill="#2c4561" />
          <rect
            x="-5"
            y="-4"
            width="7"
            height="7"
            fill={["#fff1cb", "#fb845b", "#43ddd4"][i % 3]}
          />
        </g>
      ))}
    </svg>
  );
});
export default function Neighbourhood({ categories }) {
  const [active, setActive] = useState(0);
  const [name] = categories[active];
  function step(n) {
    setActive((i) => (i + n + stops.length) % stops.length);
  }
  return (
    <section
      className="city neighbourhood"
      aria-label="Explore categories on an illustrated map"
    >
      <div className="district">
        <Streets />
        {stops.map(({ x, y, color }, i) => {
          const [title, Symbol] = categories[i];
          return (
            <button
              key={title}
              type="button"
              className="place"
              aria-pressed={active === i}
              onClick={() => setActive(i)}
              style={{
                left: x / 6 + "%",
                top: (y - (y === 100 ? 58 : 71)) / 3.6 + "%",
                "--place": color,
              }}
            >
              <Symbol />
              {title}
            </button>
          );
        })}
      </div>
      <div className="districtBar">
        <div className="line">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous category"
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next category"
          >
            <ChevronRight />
          </button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <h3>{name}</h3>
          <small>{stops[active].hint}</small>
        </div>
        <Link
          className="btn primary"
          to={"/explore?category=" + encodeURIComponent(name)}
          aria-label={"Explore " + name}
        >
          <span>Explore</span>
          <ArrowUpRight />
        </Link>
      </div>
    </section>
  );
}
