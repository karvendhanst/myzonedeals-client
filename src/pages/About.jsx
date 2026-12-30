import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  MapPinned,
  Store,
  UserRound,
  House,
  Tag,
  CalendarDays,
} from "lucide-react";
import { dashboard } from "../api/client";
import "../styles/about.css";

const pins = [
  ["Rentals", House, 20, 49, "#3860bd"],
  ["Offers", Tag, 51, 67, "#007563"],
  ["Events", CalendarDays, 80, 36, "#8046b8"],
];

function LocalMap() {
  return (
    <div
      className="about-map"
      role="group"
      aria-label="Explore listings by category"
    >
      <svg className="about-streets" viewBox="0 0 560 350" aria-hidden="true">
        <defs>
          <pattern
            id="blocks"
            width="130"
            height="92"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-21)"
          >
            <rect width="130" height="92" fill="#e8e4cc" />
            <path
              d="M0 0H130V92H0Z M0 47H130 M78 0V92"
              stroke="#fff9ea"
              strokeWidth="8"
              fill="none"
            />
            <path
              d="M14 12h28v22H14zM48 12h17v22H48zM90 61h26v18H90z"
              fill="#d6d5bd"
            />
          </pattern>
        </defs>
        <rect width="560" height="350" fill="url(#blocks)" />
        <path
          fill="#97c899"
          d="M0 0H138L27 114L0 87ZM340 350L306 269L422 224L445 279L418 290L440 350ZM520 0L560 0V90L495 64Z"
        />
        <path
          d="M-20 240Q83 157 177 283T360 386M305-10Q330 87 433 63T590 51"
          stroke="#87cdd6"
          strokeWidth="45"
          fill="none"
        />
        <g stroke="#fffbed" strokeWidth="16" fill="none">
          <path d="M-10 218L572 60M22 380L275-20M218-20L373 380M-10 40L570 327M419 365L505-10" />
        </g>
        <path
          d="M-20 322L272 220L395 173L578 201"
          stroke="#f5c66a"
          strokeWidth="13"
          fill="none"
        />
        <path
          className="about-route"
          d="M112 172L169 200L222 180L244 235L286 234L361 207L348 153L448 126"
          fill="none"
          stroke="#085849"
          strokeWidth="5"
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray="3 10"
        />
        {[
          [37, 41],
          [70, 29],
          [26, 69],
          [364, 293],
          [392, 275],
          [387, 319],
          [539, 26],
        ].map(([x, y]) => (
          <g key={x}>
            <circle cx={x + 3} cy={y + 4} r="10" fill="#679c69" />
            <circle cx={x} cy={y} r="10" fill="#439368" />
          </g>
        ))}
      </svg>
      {pins.map((entry) => {
        const [name, Icon, x, y, color] = entry;
        return (
          <Link
            key={name}
            to={"/explore?category=" + name}
            style={{ left: x + "%", bottom: 100 - y + "%", "--pin": color }}
          >
            <Icon />
            {name}
          </Link>
        );
      })}
    </div>
  );
}

export default function About({ user }) {
  return (
    <main className="wrap about-page">
      <section className="about-intro">
        <div>
          <div className="eyebrow">About MyZoneDeals</div>
          <h1>
            One map for <em>your neighbourhood.</em>
          </h1>
          <p>
            From a room for rent to a weekend workshop, MyZoneDeals brings local
            listings together so you can see what’s nearby and talk directly to
            the people behind them.
          </p>
          <Link className="btn primary" to="/explore">
            Explore the map <ArrowRight />
          </Link>
        </div>
        <LocalMap />
      </section>
      <section className="about-people">
        <h2>How you can use MyZoneDeals</h2>
        <div className="about-columns">
          <article>
            <MapPinned />
            <h3>Explore your area</h3>
            <p>
              Browse without signing in. Search by locality, compare prices and
              dates, then call or message the person who posted the listing.
            </p>
            <Link to="/blog">
              Read local guides <ArrowUpRight />
            </Link>
          </article>
          <article>
            <UserRound />
            <h3>Post as an individual</h3>
            <p>
              Sell a bicycle, list a flat or invite neighbours to an event. Add
              photos, choose a public meeting point and set your own dates.
            </p>
            <Link to={user ? dashboard(user) : "/signup?role=individual"}>
              {user ? "Open dashboard" : "Create a free account"}{" "}
              <ArrowUpRight />
            </Link>
          </article>
          <article>
            <Store />
            <h3>Reach local customers</h3>
            <p>
              Register your shop for free. Once it’s verified, publish offers
              and see how many people viewed them or clicked to contact you.
            </p>
            <Link to={user ? dashboard(user) : "/signup?role=shop_owner"}>
              {user ? "Open dashboard" : "Register your business"}{" "}
              <ArrowUpRight />
            </Link>
          </article>
        </div>
      </section>
      <section className="about-support">
        <div>
          <h2>Questions about a listing?</h2>
          <p>
            Buyers and sellers arrange transactions directly. Our team can help
            with listings, accounts and shop verification.
          </p>
        </div>
        <Link className="btn" to="/contact">
          Contact support <ArrowRight />
        </Link>
      </section>
      <small>
        Indian city coordinates adapted from{" "}
        <a href="https://www.geonames.org/">GeoNames</a> via all-the-cities,
        under{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
      </small>
    </main>
  );
}
