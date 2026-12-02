import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { CONTACT, NAV } from "../lib/site";

// Vector redraw of the Sequoia wordmark: the "S" in a ring followed by EQUOIA.
export function Logo({ light = false }) {
  const ink = light ? "#ffffff" : "var(--ink)";
  const ring = light ? "rgba(255,255,255,.55)" : "#9fb4c3";
  const s = light ? "var(--sky)" : "var(--teal)";
  return (
    <svg className="logo" viewBox="0 0 246 46" role="img" aria-label={CONTACT.company}>
      <circle cx="22" cy="23" r="20" fill="none" stroke={ring} strokeWidth="1.3" />
      <path d="M15 17.8 H31.5 Q38.6 17.8 40.6 22.6" fill="none" stroke={s} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M3.6 23.4 Q5.6 28.2 12.6 28.2 H29" fill="none" stroke={s} strokeWidth="3.4" strokeLinecap="round" />
      <text
        x="46"
        y="39"
        fill={ink}
        textLength="198"
        lengthAdjust="spacingAndGlyphs"
        style={{ font: "600 44px var(--font-display), Georgia, serif", letterSpacing: "0.02em" }}
      >
        EQUOIA
      </text>
    </svg>
  );
}

function Navbar() {
  const { pathname } = useRouter();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  // light-on-dark nav while sitting over the Exports video hero
  const onDark = pathname === "/exports" && !scrolled && !open;

  return (
    <header className={`nav ${scrolled ? "nav--scrolled" : ""} ${open ? "nav--open" : ""} ${onDark ? "nav--dark" : ""}`}>
      <div className="nav__bar container">
        <Link href="/" aria-label="Sequoia Enterprises home">
          <Logo light={onDark} />
        </Link>
        <nav className="nav__links" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`nav__link ${pathname === n.href ? "is-active" : ""}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <a href="#contact" className="btn btn--primary btn--sm nav__cta">
          Contact
        </a>
        <button type="button" className="nav__toggle" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span />
          <span />
        </button>
      </div>
      <div className="nav__mobile">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={`nav__mobile-link ${pathname === n.href ? "is-active" : ""}`}>
            {n.label}
          </Link>
        ))}
        <a href="#contact" className="nav__mobile-link" onClick={() => setOpen(false)}>
          Contact
        </a>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="container">
        <div className="footer__cta">
          <div>
            <p className="eyebrow eyebrow--light">Contact us</p>
            <h2>Let&rsquo;s talk about your next shipment, project or home.</h2>
          </div>
          <a className="btn btn--light" href={`mailto:${CONTACT.email}`}>
            Email us
          </a>
        </div>
        <div className="footer__grid">
          <div>
            <Logo light />
            <p className="footer__tag">
              Exports, tiles and interiors from Hyderabad: one partner, three divisions.
            </p>
          </div>
          <div>
            <h3>Divisions</h3>
            {NAV.slice(1).map((n) => (
              <Link key={n.href} href={n.href}>
                {n.label}
              </Link>
            ))}
          </div>
          <div>
            <h3>Visit</h3>
            <p>{CONTACT.address}</p>
          </div>
          <div>
            <h3>Reach</h3>
            <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </div>
        </div>
        <div className="footer__bottom">
          <span>
            &copy; {new Date().getFullYear()} {CONTACT.company}. All rights reserved.
          </span>
          <span>Hyderabad, India</span>
        </div>
      </div>
    </footer>
  );
}

export default function Layout({ children }) {
  // fade-in-on-scroll for any element with .reveal
  const { asPath } = useRouter();
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );
    const scan = () => document.querySelectorAll(".reveal:not(.is-in)").forEach((el) => io.observe(el));
    scan();
    // pick up elements that mount later (dynamic sections, re-renders)
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [asPath]);

  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  );
}
