import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Expand,
  Flag,
  Link2,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Share2,
  X,
} from "lucide-react";
import { api, date, listingPrice, useData } from "../api/client";
import "../styles/listingDetail.css";
import Description from "../Description";

function Gallery({ images, title }) {
  const [index, setIndex] = useState(0);
  const viewer = useRef(null);
  const swipe = useRef(null);
  const many = images.length > 1;
  function step(delta) {
    setIndex((i) => (i + delta + images.length) % images.length);
  }
  function keys(event) {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  }
  const controls = many && (
    <>
      <button
        className="photo-prev"
        aria-label="Previous photo"
        onClick={() => step(-1)}
      >
        <ChevronLeft />
      </button>
      <button
        className="photo-next"
        aria-label="Next photo"
        onClick={() => step(1)}
      >
        <ChevronRight />
      </button>
      <span className="photo-count" aria-live="polite">
        {index + 1} / {images.length}
      </span>
    </>
  );
  return (
    <section
      className="detail-gallery"
      aria-label="Listing photos"
      onKeyDown={keys}
      onTouchStart={(event) => {
        swipe.current =
          many && event.touches.length === 1 ? event.touches[0] : null;
      }}
      onTouchMove={(event) => {
        if (event.touches.length > 1) swipe.current = null;
      }}
      onTouchEnd={(event) => {
        if (!swipe.current) return;
        const point = event.changedTouches[0];
        const dx = point.clientX - swipe.current.clientX;
        const dy = point.clientY - swipe.current.clientY;
        swipe.current = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5)
          step(dx < 0 ? 1 : -1);
      }}
    >
      <div className="photo-stage">
        <button
          className="photo-open"
          aria-label="Expand photo"
          onClick={() => viewer.current.showModal()}
        >
          <img key={index} src={images[index]} alt={title} />
          <span>
            <Expand />
          </span>
        </button>
        {controls}
      </div>
      {many && (
        <div className="photo-strip">
          {images.map((src, i) => (
            <button
              key={i}
              aria-label={"View photo " + (i + 1)}
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
            >
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      )}
      <dialog
        ref={viewer}
        aria-label="Enlarged listing photos"
        className="photo-viewer"
        onClick={(e) => {
          if (e.target === e.currentTarget) viewer.current.close();
        }}
      >
        <img key={index} src={images[index]} alt={title} />
        <button
          className="photo-close"
          aria-label="Close photos"
          onClick={() => viewer.current.close()}
        >
          <X />
        </button>
        {controls}
      </dialog>
    </section>
  );
}

export default function Detail({ id }) {
  const path = "/listings/" + id;
  const { data: p, error, refetch } = useData(path);
  const [msg, message] = useState("");
  const [report, setReport] = useState("");
  const confirm = useRef(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href);
      message("Link copied");
    } catch {
      message("Copy the link from your address bar.");
    }
  }
  async function share() {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title: p.title, url: location.href });
    } catch (e) {
      if (e.name !== "AbortError") await copy();
    }
  }
  async function submitReport() {
    setReport("sending");
    try {
      await api(path + "/report", {});
      setReport("sent");
      message("Reported for review.");
    } catch (e) {
      setReport("");
      message(e.message);
    }
  }
  const track = () => api(path + "/contact", {}).catch(() => {});
  const price = listingPrice(p?.price),
    original = listingPrice(p?.original);
  const photos = p?.images?.filter(Boolean) || [];
  const coords = p?.location?.coordinates;
  return (
    <main className="wrap listing-detail">
      <div className="detail-tools">
        <Link className="line" to="/explore">
          <ArrowLeft /> Explore
        </Link>
        {p && (
          <>
            <button onClick={copy} aria-label="Copy link" title="Copy link">
              <Link2 />
            </button>
            <button onClick={share}>
              <Share2 />
              Share
            </button>
          </>
        )}
      </div>
      {msg && (
        <div role="status" className="detail-status">
          {msg}
          <button
            className="plain"
            aria-label="Dismiss message"
            onClick={() => message("")}
          >
            <X />
          </button>
        </div>
      )}
      {!p ? (
        <div role="status">
          {error ? (
            <>
              {error.message} <button onClick={() => refetch()}>Retry</button>
            </>
          ) : (
            "Loading listing..."
          )}
        </div>
      ) : (
        <div className={"detail-layout" + (photos.length ? "" : " text-only")}>
          {!!photos.length && <Gallery images={photos} title={p.title} />}
          <section className="detail-info">
            <div className="detail-tags">
              <span>{p.category}</span>
              {p.kind && p.kind !== p.category && <span>{p.kind}</span>}
            </div>
            <h1>{p.title}</h1>
            {price && (
              <div className="detail-price">
                {price} {original && original !== price && <s>{original}</s>}
              </div>
            )}
            {p.area && (
              <div className="detail-meta">
                <MapPin />
                {p.area}
              </div>
            )}
            {p.end && (
              <div className="detail-meta">
                <CalendarDays />
                Available until {date(p.end)}
              </div>
            )}
            <div className="detail-contact">
              {p.contact && (
                <>
                  <a
                    className="primary btn"
                    href={"tel:+91" + p.contact}
                    onClick={track}
                  >
                    <Phone />
                    Call
                  </a>
                  <a
                    className="btn chat-link"
                    href={"https://wa.me/91" + p.contact}
                    onClick={track}
                  >
                    <MessageCircle />
                    WhatsApp
                  </a>
                </>
              )}
              {coords?.length === 2 && (
                <a
                  className="btn directions-link"
                  href={
                    "https://www.google.com/maps/dir/?api=1&destination=" +
                    coords[1] +
                    "," +
                    coords[0]
                  }
                  onClick={track}
                >
                  <Navigation />
                  Get directions
                </a>
              )}
            </div>
            <button
              className="plain detail-report"
              disabled={!!report}
              onClick={() => confirm.current.showModal()}
            >
              <Flag />
              {report === "sent" ? "Reported" : "Report listing"}
            </button>
            <dialog
              ref={confirm}
              className="report-dialog"
              aria-labelledby="report-heading"
            >
              <h2 id="report-heading">Report this listing for review?</h2>
              <div className="line">
                <button onClick={() => confirm.current.close()}>Cancel</button>
                <button
                  className="primary"
                  onClick={() => {
                    confirm.current.close();
                    submitReport();
                  }}
                >
                  Report
                </button>
              </div>
            </dialog>
          </section>
          {(p.description?.trim() || p.details?.trim()) && (
            <section className="detail-about">
              <h2>About this listing</h2>
              <Description text={p.description} />
              <Description text={p.details} />
            </section>
          )}
        </div>
      )}
    </main>
  );
}
