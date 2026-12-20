import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Handshake,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  UsersRound,
  Video,
  WalletCards,
  X,
} from "lucide-react";
import Container from "../../components/layout/Container";
import Reveal from "../../components/Reveal";
import BrandLogo from "../../components/BrandLogo";

const NAV = [
  ["product", "Product"],
  ["brands", "For Brands"],
  ["creators", "For Creators"],
  ["how-it-works", "How It Works"],
];

const FEATURES = [
  {
    icon: CalendarDays,
    title: "Campaign management",
    description: "Bring objectives, budgets, timelines, briefs and deliverable requirements into one clear campaign plan.",
    image: "/images/landing/campaign-creative.webp",
    alt: "A colorful creator campaign and product collaboration moodboard",
    availability: "Campaign workflow preview",
  },
  {
    icon: Search,
    title: "Creator discovery",
    description: "Find relevant creators by the communities, content and collaboration style that fit your brief.",
    image: "/images/landing/creator-network.webp",
    alt: "Illustration of creators sharing content across a social network",
    availability: "Provider connection required",
    emptyState: "Creator discovery becomes available when an authorized data provider is connected.",
  },
  {
    icon: ClipboardCheck,
    title: "Deliverable management",
    description: "Keep briefs, draft submissions, feedback and approval steps together throughout a collaboration.",
    image: "/images/landing/brand-partnership.webp",
    alt: "Illustration of two people agreeing on a brand partnership",
    availability: "Deliverable workflow preview",
  },
  {
    icon: WalletCards,
    title: "Performance and payout tracking",
    description: "Review supported coupon attribution, actual order data, invoices and payout statuses in context.",
    image: "/images/landing/collaboration-artwork.webp",
    alt: "Provided creator collaboration artwork; social-style counts are part of the image, not CollabFlow analytics",
    availability: "Connected data required",
    imageNote: "The embedded social-style counts are part of the supplied artwork, not CollabFlow performance data.",
  },
];

const STEPS = [
  {
    number: "01",
    icon: UsersRound,
    title: "Create your account",
    description: "Choose Brand or Creator and complete the profile details for your role.",
  },
  {
    number: "02",
    icon: Search,
    title: "Discover and connect",
    description: "Brands can invite creators; creator discovery requires an authorized provider connection.",
  },
  {
    number: "03",
    icon: MessageSquareText,
    title: "Collaborate and review",
    description: "Align on the brief, share drafts, exchange feedback and keep approval steps visible.",
  },
  {
    number: "04",
    icon: CheckCircle2,
    title: "Publish and measure",
    description: "Follow approved content and review supported order or payout data when its source is connected.",
  },
];

const BRAND_TASKS = [
  "Set campaign goals, budgets and timing",
  "Define creator requirements and deliverables",
  "Discover creators through an authorized provider and send invitations",
  "Coordinate collaborations and content reviews",
  "Keep campaign status and results together",
];

const CREATOR_TASKS = [
  "Build a profile that showcases your content and niche",
  "Receive invitations and review campaign briefs",
  "Submit deliverables and respond to feedback",
  "Follow approvals and payout status",
];

function PageLink({ id, label, active, onClick }) {
  return (
    <a
      href={`#${id}`}
      className={active === id ? "landing-nav__link is-active" : "landing-nav__link"}
      onClick={onClick}
    >
      {label}
    </a>
  );
}

function JourneySection({ id, eyebrow, title, description, image, imageAlt, tasks, role, reverse }) {
  const isBrand = role === "brand";
  return (
    <section id={id} className={`landing-section journey-section${reverse ? " journey-section--reverse" : ""}`}>
      <Container>
        <Reveal className="journey-card">
          <div className="journey-copy">
            <p className="eyebrow">{eyebrow}</p>
            <h2>{title}</h2>
            <p className="journey-description">{description}</p>
            <ul className="journey-list">
              {tasks.map((task) => (
                <li key={task}><Check size={17} aria-hidden="true" />{task}</li>
              ))}
            </ul>
            <Link className="button button--primary" to={`/login?register=${role}`}>
              {isBrand ? "Start as a Brand" : "Join as a Creator"}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className="journey-image">
            <img src={image} alt={imageAlt} loading="lazy" decoding="async" />
            <div className="journey-image__caption">
              <span>{isBrand ? "Plan with clarity" : "Create with confidence"}</span>
              <span className="journey-image__icon"><BadgeCheck size={18} aria-hidden="true" /></span>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 12);
      const current = NAV.map(([id]) => id).find((id) => {
        const element = document.getElementById(id);
        if (!element) return false;
        const bounds = element.getBoundingClientRect();
        return bounds.top <= 150 && bounds.bottom >= 150;
      });
      setActive(current || "");
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="landing-page">
      <header className={`landing-header${scrolled ? " is-scrolled" : ""}`}>
        <Container>
          <div className="landing-nav">
            <Link to="/" className="landing-nav__brand" aria-label="CollabFlow home">
              <BrandLogo size="sm" theme="dark" />
            </Link>
            <nav className="landing-nav__links" aria-label="Main navigation">
              {NAV.map(([id, label]) => (
                <PageLink key={id} id={id} label={label} active={active} />
              ))}
            </nav>
            <div className="landing-nav__actions">
              <Link to="/login" className="landing-nav__signin !text-purple-300 hover:!text-white flex items-center gap-1 font-semibold"><Sparkles size={14} className="text-purple-400" /> Demo Person</Link>
              <Link to="/login" className="landing-nav__signin">Sign In</Link>
              <Link to="/login?register=brand" className="button button--small button--primary">
                Get Started <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
              <button
                type="button"
                className="landing-menu-button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={menuOpen}
                aria-controls="landing-mobile-menu"
              >
                {menuOpen ? <X size={21} /> : <Menu size={21} />}
              </button>
            </div>
          </div>
        </Container>
        {menuOpen && (
          <nav id="landing-mobile-menu" className="landing-mobile-menu" aria-label="Mobile navigation">
            {NAV.map(([id, label]) => (
              <PageLink key={id} id={id} label={label} active={active} onClick={closeMenu} />
            ))}
            <Link to="/login" className="landing-mobile-menu__signin" onClick={closeMenu}>Sign In</Link>
            <Link to="/login?register=brand" className="button button--primary" onClick={closeMenu}>
              Get Started <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </nav>
        )}
      </header>

      <main>
        <section className="hero-section">
          <Container>
            <div className="hero-layout">
              <div className="hero-copy">
                <Reveal>
                  <p className="hero-kicker"><span className="hero-kicker__dot" /> A calmer way to collaborate</p>
                  <h1>Great campaigns start with <span>better collaborations.</span></h1>
                  <p className="hero-description">
                    One place for brands and creators to discover each other, manage campaigns, review content and track results.
                  </p>
                  <div className="hero-actions">
                    <Link to="/login?register=brand" className="button button--primary button--large">
                      I&apos;m a Brand <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                    <Link to="/login" className="button button--secondary button--large !border-purple-500/60 !text-purple-300 hover:!text-white flex items-center gap-2"><Sparkles size={17} className="text-purple-400" /> Explore Demo</Link>
                    <Link to="/login?register=creator" className="button button--secondary button--large">
                      I&apos;m a Creator <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                  </div>
                  <div className="hero-trust">
                    <ShieldCheck size={17} aria-hidden="true" />
                    <span>Separate sign-up paths, one shared workspace</span>
                  </div>
                </Reveal>
              </div>

              <Reveal className="hero-visual" delay={100}>
                <div className="hero-orbit hero-orbit--one" aria-hidden="true" />
                <div className="hero-orbit hero-orbit--two" aria-hidden="true" />
                <div className="hero-photo">
                  <img
                    src="/images/landing/creator-video.webp"
                    alt="A small creative team recording a product video together"
                    width={1152}
                    height={768}
                    fetchPriority="high"
                  />
                  <div className="hero-photo__shade" />
                  <div className="hero-photo__label">
                    <span className="hero-photo__label-icon"><Video size={17} aria-hidden="true" /></span>
                    <span><strong>Made together</strong><small>From first brief to final post</small></span>
                  </div>
                </div>
                <div className="hero-float-card hero-float-card--review">
                  <span className="float-icon float-icon--lilac"><ClipboardCheck size={18} aria-hidden="true" /></span>
                  <span><strong>Draft ready</strong><small>Review when it suits you</small></span>
                  <CheckCircle2 size={17} className="float-check" aria-hidden="true" />
                </div>
                <div className="hero-float-card hero-float-card--brief">
                  <span className="float-icon float-icon--plum"><Handshake size={18} aria-hidden="true" /></span>
                  <span><strong>One shared brief</strong><small>Clear from the start</small></span>
                </div>
              </Reveal>
            </div>
            <div className="hero-bottom-note">
              <span>Built for both sides of the collaboration</span>
              <span className="hero-bottom-note__line" />
              <span>Brands <span aria-hidden="true">+</span> Creators</span>
            </div>
          </Container>
        </section>

        <section id="product" className="landing-section product-section">
          <Container>
            <Reveal className="section-heading">
              <p className="eyebrow">A better way to work</p>
              <h2>Every moving piece, in one thoughtful workspace.</h2>
              <p>Keep campaign plans, content reviews and collaboration details easier to follow—without losing the human part.</p>
            </Reveal>
            <Reveal className="product-preview" delay={80}>
              <div className="preview-topbar">
                <div className="preview-brand"><span className="preview-brand__mark">C</span><span>CollabFlow</span></div>
                <span className="preview-demo-label"><Sparkles size={13} aria-hidden="true" /> Illustrative product preview</span>
              </div>
              <div className="preview-shell">
                <aside className="preview-sidebar" aria-label="Illustrative workspace navigation">
                  <span className="preview-sidebar__label">WORKSPACE</span>
                  <span className="preview-side-link is-current"><LayoutDashboard size={15} /> Overview</span>
                  <span className="preview-side-link"><CalendarDays size={15} /> Campaigns</span>
                  <span className="preview-side-link"><UsersRound size={15} /> Collaborations</span>
                  <span className="preview-side-link"><ClipboardCheck size={15} /> Deliverables</span>
                  <div className="preview-sidebar__bottom"><span className="preview-avatar">CF</span><span>Brand workspace</span></div>
                </aside>
                <div className="preview-main">
                  <div className="preview-heading">
                    <div><span className="preview-overline">CAMPAIGN WORKSPACE</span><h3>Campaign overview</h3></div>
                    <span className="preview-sample-tag">Illustrative only</span>
                  </div>
                  <div className="preview-content-grid">
                    <div className="preview-panel preview-campaign">
                      <div className="preview-panel__heading"><span>Campaign brief</span><span className="preview-status"><span /> In review</span></div>
                      <div className="preview-campaign__body">
                        <div className="preview-campaign__copy">
                          <span className="preview-chip">Example campaign</span>
                          <h4>Make room for good ideas.</h4>
                          <p>A shared place for the brief, content requirements and review notes.</p>
                          <div className="preview-meta"><span><CalendarDays size={14} /> Timeline</span><span><Tag size={14} /> Deliverables</span></div>
                        </div>
                        <div className="preview-post">
                          <img src="/images/landing/social-post-example.webp" alt="Illustrative social-post artwork supplied for a content preview; not a CollabFlow creator profile or tracked campaign" loading="lazy" decoding="async" />
                          <span>Illustrative post image</span>
                        </div>
                      </div>
                    </div>
                    <div className="preview-panel preview-checklist">
                      <div className="preview-panel__heading"><span>Review checklist</span><Clock3 size={15} /></div>
                      <div className="preview-check-row"><span className="preview-check-icon"><Check size={13} /></span><span><strong>Brief shared</strong><small>Campaign details</small></span></div>
                      <div className="preview-check-row"><span className="preview-check-icon"><Check size={13} /></span><span><strong>Draft submitted</strong><small>Content review</small></span></div>
                      <div className="preview-check-row preview-check-row--pending"><span className="preview-pending-icon" /><span><strong>Feedback due</strong><small>Next review step</small></span></div>
                      <div className="preview-data-note"><ShieldCheck size={14} /> No live creator or performance data shown</div>
                    </div>
                  </div>
                  <div className="preview-footnote">
                    <span><LockKeyholeIcon /> Illustrative interface only; not live campaign activity or analytics.</span>
                    <span>Social-post image is supplied artwork, not an actual CollabFlow profile.</span>
                  </div>
                </div>
              </div>
            </Reveal>
            <p className="product-availability">
              Account registration and sign-in are available. Shared campaign data and workflow services require a connected backend;
              creator discovery, order attribution and payout updates also depend on authorized data providers.
            </p>
          </Container>
        </section>

        <section className="landing-section features-section">
          <Container>
            <Reveal className="section-heading">
              <p className="eyebrow">The essentials, connected</p>
              <h2>Less chasing. More making.</h2>
              <p>Purpose-built workflows help brands and creators know what is happening and what comes next.</p>
            </Reveal>
            <div className="feature-grid">
              {FEATURES.map(({ icon: Icon, title, description, image, alt, availability, emptyState, imageNote }, index) => (
                <Reveal key={title} className={`feature-card${index === 0 ? " feature-card--wide" : ""}`} delay={index * 70}>
                  <div className="feature-card__image">
                    <img src={image} alt={alt} loading="lazy" decoding="async" />
                    <span className="feature-card__availability"><Icon size={14} aria-hidden="true" />{availability}</span>
                  </div>
                  <div className="feature-card__body">
                    <h3>{title}</h3>
                    <p>{description}</p>
                    {emptyState && <div className="feature-empty-state"><Search size={16} aria-hidden="true" /><span>{emptyState}</span></div>}
                    {imageNote && <p className="feature-card__note">{imageNote}</p>}
                  </div>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>

        <section id="how-it-works" className="landing-section steps-section">
          <Container>
            <Reveal className="section-heading">
              <p className="eyebrow">How it works</p>
              <h2>Four steps to a smoother collaboration.</h2>
              <p>One clear path from choosing your role to reviewing campaign outcomes.</p>
            </Reveal>
            <div className="steps-grid">
              {STEPS.map(({ number, icon: Icon, title, description }, index) => (
                <Reveal className="step-card" key={number} delay={index * 80}>
                  <div className="step-card__top"><span>{number}</span><Icon size={20} aria-hidden="true" /></div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>

        <JourneySection
          id="brands"
          eyebrow="For brands"
          title="Run campaigns with a little more room to think."
          description="Bring the brief, creator conversations and review steps together so the team can focus on the work."
          image="/images/landing/campaign-creative.webp"
          imageAlt="A campaign moodboard with creator content and partner products"
          tasks={BRAND_TASKS}
          role="brand"
        />
        <JourneySection
          id="creators"
          eyebrow="For creators"
          title="Spend less time chasing details. More time creating."
          description="See the campaign expectations, share your work and keep feedback and approval steps in view."
          image="/images/landing/creator-video.webp"
          imageAlt="Creators filming a short product video together"
          tasks={CREATOR_TASKS}
          role="creator"
          reverse
        />

        <section className="collaboration-art-section">
          <Container>
            <Reveal className="collaboration-art-card">
              <img src="/images/landing/collaboration-artwork.webp" alt="Creator collaboration artwork supplied by the user; embedded social counts are illustrative artwork, not CollabFlow data" loading="lazy" decoding="async" />
              <div className="collaboration-art-copy">
                <p className="eyebrow">Better work, together</p>
                <h2>Make space for the ideas only a good partnership can create.</h2>
                <p>Clear expectations keep the process moving. Creativity makes the collaboration worth remembering.</p>
                <p className="artwork-disclaimer">The social-style counts embedded in this supplied artwork do not represent CollabFlow users or results.</p>
              </div>
            </Reveal>
          </Container>
        </section>

        <section className="landing-section final-cta-section">
          <Container>
            <Reveal className="final-cta">
              <div className="final-cta__orb" aria-hidden="true" />
              <div className="final-cta__content">
                <p className="eyebrow">A better collaboration starts here</p>
                <h2>Make every collaboration count.</h2>
                <p>Bring your campaigns, creators and content into one organised workspace.</p>
                <div className="final-cta__actions">
                  <Link to="/login?register=brand" className="button button--light button--large">
                    Get Started <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                  <Link to="/login" className="button button--outline-light button--large">Sign In</Link>
                </div>
              </div>
              <div className="final-cta__seal" aria-hidden="true"><Handshake size={35} /></div>
            </Reveal>
          </Container>
        </section>
      </main>

      <footer className="landing-footer">
        <Container>
          <div className="footer-main">
            <div className="footer-brand">
              <Link to="/" aria-label="CollabFlow home"><BrandLogo size="sm" theme="dark" /></Link>
              <p>One considered workspace for better brand and creator collaborations.</p>
            </div>
            <div className="footer-links">
              <h2>Explore</h2>
              {NAV.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
            </div>
            <div className="footer-links">
              <h2>Account</h2>
              <Link to="/login">Sign In</Link>
              <Link to="/login?register=brand">Get Started</Link>
            </div>
          </div>
          <div className="footer-legal">
            <p id="privacy"><strong>Privacy</strong> — Registration details are used to create and secure your account. Creator and campaign information is not presented as live platform data unless its source is connected.</p>
            <p id="terms"><strong>Terms</strong> — Brands and creators are responsible for campaign agreements, content rights and payment terms. CollabFlow does not process payouts.</p>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} CollabFlow</span>
            <div><a href="#privacy">Privacy</a><a href="#terms">Terms</a></div>
          </div>
        </Container>
      </footer>
    </div>
  );
}

function LockKeyholeIcon() {
  return <ShieldCheck size={14} aria-hidden="true" />;
}
