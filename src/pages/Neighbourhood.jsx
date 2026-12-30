import { Link } from "react-router-dom";
import { House, Tag, CalendarDays } from "lucide-react";
import "../styles/neighbourhood.css";

const repeat = (count, render) =>
  Array.from({ length: count }, (_, i) => render(i));

function Palm({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path fill="#885942" d="M-8 0Q19-108 0-191Q30-107 4 0Z" />
      <g transform="translate(0 -188)">
        {[-1, 1].map((s) => (
          <g key={s} transform={`scale(${s} 1)`}>
            <path
              fill="#138577"
              d="M0 2Q18-53 68-21Q42-27 30-12L27-20L26-10Z"
            />
            <path
              fill="#075952"
              d="M-2 0Q57-23 72 34L60 21L60 16L57 19L37 10L33 4L33 9Z"
            />
            <path fill="#0c7362" d="M0 0Q41 0 37 51L30 36L26 35L23 24L22 30Z" />
          </g>
        ))}
        <path
          d="M0 0Q-5-42 -35-44Q-5-46 1-24Q6-46 31-49Q9-36 0 0"
          fill="#35956c"
        />
      </g>
    </g>
  );
}
function Window({ x, y, w = 38, h = 54, arched = false }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} rx={arched ? w / 2 : 2} fill="#16474c" />
      {arched && <rect y={h / 2} width={w} height={h / 2} fill="#16474c" />}
      <path
        fill="#377277"
        d={`M3 ${h - 3}v-${h / 2}l${w - 6} -8v${h / 2 + 8}Z`}
      />
      <path
        stroke="#fff1bf"
        strokeWidth="2.5"
        d={`M${w / 2} 0v${h}M0 ${h * 0.45}h${w}`}
      />
      <rect x="-4" y={h} width={w + 8} height="5" fill="#fff3db" />
    </g>
  );
}
function Awning({ x, y, width, color }) {
  const w = width / 10;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x="9"
        y="27"
        width={width - 17}
        height="22"
        fill="#311426"
        opacity=".24"
      />
      {repeat(10, (i) => (
        <g key={i} fill={i % 2 ? color : "#fff3d5"}>
          <path
            d={`M${8 + i * (w - 1.6)} 0h${w - 1.5}L${(i + 1) * w} 26H${i * w}Z`}
          />
          <path d={`M${i * w} 26h${w}v6a${w / 2} ${w / 2} 0 0 1 -${w} 0Z`} />
        </g>
      ))}
      <path
        d={`M0 26h${width}`}
        stroke="#302421"
        strokeWidth="3"
        opacity=".15"
      />
    </g>
  );
}
function Plant({ x, y, size = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {[-65, -35, 0, 38, 65].map((a, i) => (
        <path
          key={a}
          transform={`rotate(${a})`}
          d="M0 0Q-20-21 1-42Q12-15 0 0"
          fill={i % 2 ? "#138268" : "#004e45"}
        />
      ))}
      <path d="M-15-3H15L11 20H-11Z" fill="#d75a39" />
      <rect x="-18" y="-5" width="36" height="7" rx="2" fill="#ff9061" />
    </g>
  );
}
function Scooter() {
  return (
    <g className="scooter" transform="translate(329 375)">
      <ellipse cx="61" cy="22" rx="94" ry="6" fill="#062d32" opacity=".28" />
      {[0, 108].map((x) => (
        <g key={x}>
          <circle cx={x} r="21" fill="#143037" />
          <circle cx={x} r="12" fill="#ffedcc" />
          <circle cx={x} r="6" fill="#557171" />
        </g>
      ))}
      <path
        d="M-25-4Q-26-36 7-41H39L53-6H80L89-21L77-57L87-60L107-20Q130-26 133-6Q112-16 90 3H39L26-6Z"
        fill="#df3e29"
      />
      <path d="M-25-5Q-27-34 14-36Q41-36 41-5H32Q23-22-6-12Z" fill="#ff6940" />
      <path d="M52-5H83L93-39" stroke="#153743" strokeWidth="5" fill="none" />
      <rect x="-4" y="-46" width="54" height="10" rx="5" fill="#112e35" />
      <path
        d="M82-53L73-76M85-55H60"
        fill="none"
        stroke="#11373a"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <ellipse cx="71" cy="-76" rx="8" ry="5" fill="#17424a" />
      <path fill="#ff6033" d="M75-65L97-69V-50H77Z" />
      <rect x="94" y="-69" width="6" height="18" rx="3" fill="#fff0ba" />
      <path stroke="#ffc273" strokeWidth="4" d="M-11-23H13M-22-15H-15" />
    </g>
  );
}
export function Street() {
  return (
    <svg className="street-art" viewBox="0 0 660 430" aria-hidden="true">
      <circle cx="423" cy="189" r="151" fill="var(--sun)" />
      <g fill="#fff" opacity=".72" className="clouds">
        <path d="M59 96q8-19 28-14q13-43 53-12q27-9 32 14q18-2 26 12Z" />
        <path d="M464 77q10-20 32-13q14-37 43-14q22-5 24 14q20-1 23 13Z" />
      </g>
      <path
        d="M232 63q10-3 17 6q3-13 16-13M261 86q8-3 13 5q4-10 13-10M204 84q7-1 11 4q2-7 11-8"
        stroke="var(--bird)"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g fill="#69b9af" opacity=".4">
        {[112, 167, 112, 200, 140, 186, 246, 207, 147, 171, 136].map((h, i) => (
          <g key={i} transform={`translate(${i * 57 + 34} ${350 - h})`}>
            <rect width="57" height={h} />
            <rect x="14" y="-9" width="27" height="9" />
            {repeat(6, (j) => (
              <rect
                key={j}
                x={9 + 16 * (j % 3)}
                y={11 + 17 * Math.floor(j / 3)}
                width="8"
                height="11"
                fill="#d2efde"
              />
            ))}
          </g>
        ))}
      </g>
      <Palm x={103} y={343} scale={0.93} />
      <Palm x={568} y={332} scale={1.28} />
      <path
        d="M16 371Q42 284 77 314Q116 268 159 324H611Q642 253 682 260V381H24Z"
        fill="#2f9971"
      />
      <path d="M58 360H660V430H-56Q-6 417 58 360" fill="var(--paving)" />
      <path d="M16 382H660" stroke="#fff4d8" strokeWidth="7" />
      <path
        d="M0 411H660"
        stroke="#fff4d8"
        strokeWidth="4"
        strokeDasharray="43 35"
      />
      <path fill="#cc793b" d="M118 365V208L196 157L279 208V365Z" />
      <path fill="#ffcf6e" d="M118 365V208L190 163L254 208V365Z" />
      <path
        d="M106 210L190 151L272 210"
        stroke="#ae462a"
        strokeWidth="11"
        strokeLinejoin="round"
        fill="none"
      />
      <Window x={136} y={216} w={33} h={43} />
      <Window x={194} y={216} w={33} h={43} />
      <rect x="113" y="273" width="142" height="8" fill="#fffae7" />
      <rect x="148" y="297" width="49" height="68" rx="3" fill="#15756c" />
      <rect x="155" y="304" width="35" height="26" fill="#95d8bc" />
      <circle cx="186" cy="346" r="3" fill="#fff2b2" />
      <path fill="#208d7c" d="M455 199H617V365H455Z" />
      <path fill="#07514c" d="M445 196H624V208H445ZM465 264H610V365H465Z" />
      <path
        d="M498 223H579"
        stroke="#bff3cd"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <Awning x={449} y={240} width={180} color="#f1a12d" />
      {repeat(3, (j) => (
        <g key={j} transform={`translate(${498 + 34 * j} 327)`}>
          {repeat(8, (i) => (
            <circle
              key={i}
              cx={(i % 4) * 8}
              cy={-8 * Math.floor(i / 4)}
              r="6"
              fill={["#fc7750", "#ffcd46", "#a5c947"][j]}
            />
          ))}
          <rect x="-5" width="33" height="24" fill="#cd7d40" />
          <path d="M-5 7H28M-5 15H28" stroke="#834736" strokeWidth="2" />
        </g>
      ))}
      <rect x="221" y="130" width="254" height="235" fill="#b64c34" />
      <rect x="241" y="130" width="234" height="235" fill="#f98958" />
      <path d="M213 120H482V135H213Z" fill="#ffc593" />
      <path d="M221 135H475V142H221Z" fill="#7d3029" opacity=".28" />
      <path d="M237 120V104H458V120" fill="#ed724d" />
      {repeat(4, (i) => (
        <Window key={i} x={259 + i * 55} y={152} w={34} h={45} arched />
      ))}
      <path fill="#ffcb9b" d="M214 205H482V215H214Z" />
      <rect x="247" y="220" width="220" height="34" rx="3" fill="#054847" />
      <text
        x="357"
        y="244"
        fill="#fff7d9"
        textAnchor="middle"
        fontFamily="Georgia,serif"
        fontWeight="bold"
        fontSize="21"
        letterSpacing="4"
      >
        CAFE
      </text>
      <path stroke="#fdc86f" strokeWidth="2" d="M267 237H304M410 237H447" />
      <rect x="254" y="275" width="204" height="90" fill="#123e42" />
      {[262, 372].map((x) => (
        <g key={x}>
          <rect x={x} y="292" width="78" height="55" fill="#327073" />
          <path d={`M${x} 343l45-51h14l-45 51`} fill="#d6ffe6" opacity=".16" />
          <path
            d={`M${x + 39} 292v55M${x} 325h78`}
            stroke="#153f41"
            strokeWidth="4"
          />
        </g>
      ))}
      <path
        d="M345 365v-68h22v68"
        stroke="#f9ad61"
        strokeWidth="3"
        fill="#124950"
      />
      {[284, 427].map((x) => (
        <g key={x}>
          <path d={`M${x} 289v19`} stroke="#233f38" strokeWidth="2" />
          <path fill="#ffbd48" d={`M${x - 11} 311q11-21 22 0Z`} />
          <circle cx={x} cy="312" r="3" fill="#fff1c0" />
        </g>
      ))}
      <Awning x={226} y={256} width={261} color="#007568" />
      <Plant x={109} y={349} size={1.25} />
      <Plant x={231} y={349} />
      <Plant x={471} y={349} size={0.85} />
      <Plant x={618} y={345} size={1.5} />
      <g transform="translate(278 330)">
        <path
          d="M0 40L7 0H33L41 40"
          fill="#1b4641"
          stroke="#c88b54"
          strokeWidth="5"
        />
        <path
          stroke="#f7eac3"
          d="M11 14H29M13 19H27M11 24H29"
          strokeWidth="2"
        />
      </g>
      <Scooter />
    </svg>
  );
}

export default function Neighbourhood() {
  return (
    <div className="neighbourhood">
      <Street />
      {[
        [House, "Rentals"],
        [Tag, "Offers"],
        [CalendarDays, "Events"],
      ].map((entry) => {
        const [Icon, name] = entry;
        return (
          <Link
            className={"street-link street-" + name}
            key={name}
            to={"/explore?category=" + name}
          >
            <Icon />
            {name}
          </Link>
        );
      })}
    </div>
  );
}
