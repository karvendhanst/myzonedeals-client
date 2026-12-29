import Brand from "../Brand";
import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  ArrowUpRight,
  MapPinned,
  Store,
  House,
  Ticket,
  UserRound,
  ChevronRight,
  Compass,
  PhoneCall,
} from "lucide-react";
import { api, dashboard, useData, rupees } from "../api/client";

const guides = [
  {
    slug: "rental-viewing-checklist",
    category: "Rentals",
    title: "Before you pay a rental deposit",
    icon: House,
    lead: "A viewing checklist for comparing the full cost of a room or home, from maintenance fees to the daily commute.",
    sections: [
      [
        "Compare the monthly total",
        "Ask whether the rent includes maintenance, water, parking and internet. Write each amount down. A ₹12,000 flat with ₹2,000 maintenance costs more each month than a ₹13,000 flat with maintenance included. Record the deposit separately.",
      ],
      [
        "Walk the route you will actually take",
        "The public pin may indicate a nearby landmark. Confirm the meeting point before travelling. Visit during your usual commute, check access to public transport and test mobile reception inside the property.",
      ],
      [
        "Check what the deposit covers",
        "Ask for the proposed agreement, refund terms and move-in date in writing. Verify that the person offering the home has authority to rent it. Inspect the property and document existing damage before you pay. Keep a receipt.",
      ],
      [
        "If a listing feels wrong",
        "Pause if someone demands money before a viewing or asks for a banking code. Open the listing and select Report so the team can review it.",
      ],
    ],
    action: "Explore rentals",
    to: "/explore?category=Rentals",
  },
  {
    slug: "write-a-shop-offer",
    category: "For shop owners",
    title: "Write an offer customers can use",
    icon: Store,
    lead: "Show the real saving, the location and the conditions in a few lines a shopper can read on the way to your store.",
    sections: [
      [
        "Lead with the product and saving",
        "“Two filter coffees for ₹80, weekdays before 11 am” answers three questions at once. If you show an original price, use the genuine regular price for the same quantity.",
      ],
      [
        "Make the conditions clear",
        "Name the branch and include any minimum spend, stock limits, exclusions or redemption code. For a bundle, explain exactly how many items a customer receives. Choose an end date that matches the offer.",
      ],
      [
        "Check the route from the street",
        "Set the shop pin by the public entrance. Add a storefront photograph and a landmark to the description when the entrance is inside a complex. Preview the listing on a phone before sharing it.",
      ],
      [
        "Measure the response",
        "Compare views and contact clicks for offers with similar dates. A click shows interest. To measure purchases, ask the cashier to record how often customers redeem the offer.",
      ],
    ],
    action: "See business plans",
    to: "/pricing",
  },
  {
    slug: "local-event-guide",
    category: "Events",
    title: "Help guests find your next event",
    icon: Ticket,
    lead: "A practical guide to publishing a local workshop, exhibition or community gathering with clear arrival instructions.",
    sections: [
      [
        "Put the essentials in the title",
        "Include the activity and neighbourhood. “Weekend pottery workshop in Anna Nagar” gives visitors a reason to open the listing. Explain whether beginners and children are welcome.",
      ],
      [
        "Separate the event time from the listing dates",
        "Use the event details field for the date, start time and venue. Use the publishing dates to control when the post appears. End the listing when registration closes.",
      ],
      [
        "Explain entry and access",
        "State the fee per person, what it covers and whether advance registration is necessary. Include the right gate, nearest stop and any accessibility information. Ask permission before sharing a private venue address.",
      ],
      [
        "Keep the post current",
        "Update the description if the schedule changes. Archive the listing if the event is cancelled or full. Contact registered attendees directly about changes.",
      ],
    ],
    action: "Browse local events",
    to: "/explore?category=Events",
  },
];
const policies = {
  terms: [
    "Terms and conditions",
    [
      [
        "Using MyZoneDeals",
        "MyZoneDeals is a local discovery service. You can browse without registering. An individual account lets you publish personal listings. A business account lets you request shop verification and publish shop offers. Provide accurate details and keep your sign-in and verification codes private.",
      ],
      [
        "What you may publish",
        "Only post lawful goods, services and events you are authorised to advertise. Use photographs and text you have permission to share. Include the actual price, location, dates, restrictions and availability. Do not post scams, misleading discounts, duplicate spam, prohibited goods or another person’s private information without permission.",
      ],
      [
        "Public information and review",
        "Publishing allows MyZoneDeals to store, display and distribute your listing through the service. The title, images, contact number, description and location may become public. We may review, reject or remove content and suspend accounts for misuse. Use Contact to request a review.",
      ],
      [
        "Trials and subscriptions",
        "The trial starts on first publication. Drafts do not use your allowance. Each successful publication or republication counts once. Archiving does not restore quota. Check Pricing before purchase for the applicable plan, shop limits and monthly fee. Paid plans renew automatically through Razorpay until cancelled or the scheduled term ends.",
      ],
      [
        "Local transactions",
        "Buyers, sellers, property owners and organisers arrange transactions directly. Check the item, venue and terms before paying. Verification and publication do not guarantee a sale, response, product quality or availability. Report misleading content from the listing.",
      ],
      [
        "Changes and concerns",
        "Review the terms displayed when subscribing. Contact support about account decisions, payments or suspected misuse. Nothing in these terms limits rights that cannot be excluded under applicable law.",
      ],
    ],
  ],
  "refund-policy": [
    "Cancellation and refund policy",
    [
      [
        "What this policy covers",
        "This policy covers MyZoneDeals publishing subscriptions. The free trial requires no card and does not start a paid subscription automatically. Purchases from shops, rental deposits and event tickets arranged directly with advertisers are handled by those providers.",
      ],
      [
        "Stop a renewal",
        "Sign in and open Billing. Select Cancel renewal and confirm before the next charge. Check that the dashboard shows the cancellation and paid-through date. Access continues through the paid period. Cancelling future renewal does not automatically refund a previous charge.",
      ],
      [
        "When to request a review",
        "Contact us about duplicate charges, an incorrect amount, a charge after confirmed cancellation or a successful payment that did not activate your plan. We also review other requests case by case, including any applicable consumer rights. Posting does not guarantee enquiries or sales.",
      ],
      [
        "Submit a request",
        "Choose Billing and refunds in Contact. Include your registered email, payment or invoice reference, date, amount and a brief explanation. Keep the request reference. Never send a password, OTP, UPI PIN or complete payment card details.",
      ],
      [
        "Review and outcome",
        "We compare the request with payment and subscription records. We may ask for clarification by email. Approved refunds go through Razorpay to the original payment method. Bank processing times vary. If an approved refund has not arrived, contact us with your request reference.",
      ],
    ],
  ],
  privacy: [
    "Privacy policy",
    [
      [
        "Information you provide",
        "We process account names, email addresses, optional profile numbers, verification data, shop details, listing content and support requests. We use this information to manage accounts, publish listings, handle moderation and respond to requests.",
      ],
      [
        "Location and public listings",
        "If you choose current location, the browser requests permission to centre the map. Map searches send the area being viewed to the service. A published pin, photographs and the contact number on your listing are public. Choose a nearby public landmark if you do not want to disclose a home address.",
      ],
      [
        "Cookies and measurement",
        "An HTTP-only session cookie keeps you signed in. Browser storage remembers your display theme and temporarily holds your verification email. We count listing views and contact actions. The site uses SiteIntel analytics to measure site activity.",
      ],
      [
        "Service providers",
        "Google supports map display and optional sign-in. Brevo delivers email, Cloudinary stores uploaded images, and Razorpay processes subscriptions. We store payment references, invoice details and plan history. Links to WhatsApp and directions open third-party services.",
      ],
      [
        "Your choices",
        "Edit your profile from the dashboard, archive a post, sign out on all devices or revoke location access in your browser. Contact us to request access, correction or deletion. Some information may need to be retained for billing, security, disputes or legal obligations.",
      ],
    ],
  ],
  about: [
    "About MyZoneDeals",
    [
      [
        "A map for everyday local searches",
        "Find shop offers, rental homes, things to do and people offering services in your area. Browse the map freely, compare the details and contact the publisher directly.",
      ],
      [
        "For individuals",
        "Choose a category, add a price and public contact number, and place a pin near the item or event. Save a draft before submitting it for publication.",
      ],
      [
        "For local businesses",
        "Register a shop, confirm its entrance on the map and submit it for review. Once approved, publish time-limited offers and check views and contact activity in your dashboard.",
      ],
      [
        "How we earn revenue",
        "Individuals and businesses pay for publishing allowances after their trial. Visitors browse free. MyZoneDeals collects subscription payments and does not collect the price of goods from local buyers.",
      ],
    ],
  ],
};
function Cards() {
  return (
    <div className="storyGrid">
      {guides.map((g, i) => {
        const Icon = g.icon;
        return (
          <Link key={g.slug} className="story panel" to={"/blog/" + g.slug}>
            <div className={"art art" + i}>
              <Icon />
              <span>{g.category}</span>
            </div>
            <div className="stack">
              <h3>{g.title}</h3>
              <p>{g.lead}</p>
              <span className="line">
                Read article <ArrowUpRight />
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
const faq = [
  [
    "Can I browse without an account?",
    "Yes. Search a locality, choose a category or move the map. You only need an account to publish and manage your own posts.",
  ],
  [
    "When does my trial begin?",
    "Your trial starts when your first listing is published. You can create drafts and request shop approval before then. There is no automatic charge at the end of the trial.",
  ],
  [
    "What counts towards my limit?",
    "Each publication counts once, including a republication. Editing a live post does not consume another slot. Archiving an item does not return the slot.",
  ],
  [
    "How do I cancel a subscription?",
    "Open Billing, choose Cancel renewal and confirm. Your dashboard shows the end of your paid period. You can also download previous invoices there.",
  ],
  [
    "How do I report a listing?",
    "Open the listing and select Report. For additional details, send the listing link through Contact and choose Listing help.",
  ],
];
export function HomeSections({ user }) {
  const { data } = useData("/marketplace/catalog");
  return (
    <div className="homeSections">
      <section>
        <div className="eyebrow">How it works</div>
        <h2>From map to doorstep</h2>
        <div className="storyGrid">
          {[
            [
              Compass,
              "Pick an area",
              "Search by neighbourhood or allow location access. Pan the map to explore a different part of town.",
            ],
            [
              MapPinned,
              "Compare nearby options",
              "Filter by category. Select a numbered pin to zoom in, then compare prices and availability.",
            ],
            [
              PhoneCall,
              "Contact the publisher",
              "Call or message the poster to confirm details. Open directions when you’re ready to visit.",
            ],
          ].map((entry, i) => {
            const [Icon, title, copy] = entry;
            return (
              <article key={title} className="panel stack step">
                <div className="row">
                  <Icon />
                  <small>0{i + 1}</small>
                </div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            );
          })}
        </div>
      </section>
      <section>
        <div className="row">
          <h2>Publish in your neighbourhood</h2>
          <Link to="/pricing">Compare all plans →</Link>
        </div>
        <div className="split">
          {["individual", "shop_owner"].map((role, i) => {
            const plans = data?.plans.filter((p) => p.role === role) || [],
              trial = plans.find((p) => !p.price),
              first = plans.find((p) => p.price),
              Icon = i ? Store : UserRound;
            return (
              <article key={role} className="panel stack audience">
                <div className="line">
                  <Icon />
                  <h3>{i ? "Business owners" : "Individuals"}</h3>
                </div>
                <p>
                  {i
                    ? "Register your shop, mark the entrance and schedule offers. See how often people view your offers and contact you."
                    : "List a home for rent, sell an item or promote a workshop. Choose your location and manage all your posts in one place."}
                </p>
                {trial && first && (
                  <div>
                    {trial.days} days free · {trial.posts} trial posts{" "}
                    <small>
                      Paid plans from {rupees(first.price)} per month
                    </small>
                  </div>
                )}
                <Link
                  className="line"
                  to={user ? dashboard(user) : "/signup?role=" + role}
                >
                  {user
                    ? "Open dashboard"
                    : i
                      ? "Register a business"
                      : "Create a personal account"}{" "}
                  <ArrowUpRight />
                </Link>
              </article>
            );
          })}
        </div>
      </section>
      <section>
        <div className="row">
          <h2>From the MyZoneDeals blog</h2>
          <Link to="/blog">All articles →</Link>
        </div>
        <Cards />
      </section>
      <section className="faq">
        <div>
          <h2>Frequently asked questions</h2>
          <p>Need help with a listing or payment?</p>
          <Link to="/contact">Contact support →</Link>
        </div>
        <div>
          {faq.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
export function Footer({ theme }) {
  return (
    <footer>
      <div className="wrap">
        <div className="footLinks">
          <div>
            <Brand theme={theme} />
            <p>Local offers, rentals and events on one map.</p>
          </div>
          <div>
            <h3>Marketplace</h3>
            <Link to="/explore">Explore map</Link>
            <Link to="/pricing">Pricing</Link>
            <Link to="/blog">Blog</Link>
          </div>
          <div>
            <h3>Company</h3>
            <Link to="/about">About us</Link>
            <Link to="/contact">Contact us</Link>
            <Link to="/contact?topic=billing">Billing help</Link>
          </div>
          <div>
            <h3>Policies</h3>
            <Link to="/terms">Terms and conditions</Link>
            <Link to="/refund-policy">Cancellation and refund policy</Link>
            <Link to="/privacy">Privacy policy</Link>
          </div>
        </div>
        <small>© {new Date().getFullYear()} MyZoneDeals</small>
      </div>
    </footer>
  );
}
function Contact() {
  const [state, set] = useState({});
  async function submit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    set({ busy: true });
    try {
      set(await api("/support/requests", body));
    } catch (e) {
      set({ error: e.message });
    }
  }
  return (
    <section className="compact stack">
      <h1>Contact us</h1>
      <p>
        Send a question to the MyZoneDeals team. Keep your reference number so
        we can find the conversation.
      </p>
      {state.reference ? (
        <div role="status">
          Request received. Your reference is {state.reference}.
        </div>
      ) : (
        <form className="panel stack" onSubmit={submit}>
          <label>
            Reply email
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength="254"
            />
          </label>
          <label>
            What can we help with?
            <select
              name="subject"
              defaultValue={
                location.search.includes("topic=billing")
                  ? "Billing and refunds"
                  : "Listing help"
              }
            >
              {[
                "Billing and refunds",
                "Listing help",
                "Account access",
                "Privacy",
                "Other",
              ].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Message
            <textarea
              name="message"
              required
              rows="6"
              minLength="10"
              maxLength="1600"
            />
          </label>
          <small>
            For billing questions include your payment reference, date and
            amount. Never share your password, card details or verification
            code.
          </small>
          {state.error && <div role="alert">{state.error}</div>}
          <button disabled={state.busy} className="primary">
            {state.busy ? "Sending…" : "Submit request"}
          </button>
        </form>
      )}
    </section>
  );
}
export function PublicPage() {
  const { pathname } = useLocation(),
    { slug } = useParams();
  const page = pathname.split("/")[1],
    guide = guides.find((g) => g.slug === slug);
  const [title, sections] = policies[
    { "terms-and-conditions": "terms", "privacy-policy": "privacy" }[page] ||
      page
  ] || [guide?.title, guide?.sections];
  return (
    <main className="wrap section stack reading">
      <div className="line">
        <Link to="/">Home</Link>
        <ChevronRight />
        {slug ? <Link to="/blog">Blog</Link> : title || page}
      </div>
      {page === "contact" ? (
        <Contact />
      ) : page === "blog" && !slug ? (
        <>
          <h1>Local guides and ideas</h1>
          <p>
            Practical advice for visitors, individuals and local businesses.
          </p>
          <Cards />
        </>
      ) : !sections ? (
        <Link to="/blog">Article unavailable. Browse all guides.</Link>
      ) : (
        <article className="panel stack">
          <h1>{title}</h1>
          {page === "about" && (
            <small>
              Indian city coordinates adapted from{" "}
              <a href="https://www.geonames.org/">GeoNames</a> via
              all-the-cities, under{" "}
              <a href="https://creativecommons.org/licenses/by/4.0/">
                CC BY 4.0
              </a>
              .
            </small>
          )}
          {guide && <p>{guide.lead}</p>}
          {sections.map(([h, copy]) => (
            <section key={h}>
              <h2>{h}</h2>
              <p>{copy}</p>
            </section>
          ))}
          <div className="line actions">
            <Link
              className="btn primary"
              to={
                guide?.to ||
                (page === "refund-policy"
                  ? "/contact?topic=billing"
                  : "/contact")
              }
            >
              {guide?.action ||
                (page === "refund-policy"
                  ? "Request a refund review"
                  : "Contact support")}
              <ArrowUpRight />
            </Link>
            {page === "refund-policy" && (
              <Link to="/account/billing">Manage billing</Link>
            )}
          </div>
        </article>
      )}
    </main>
  );
}
