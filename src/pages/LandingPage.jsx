import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import heroEnkaImage from '../../Images/HeroEnka.png';

const VALUE_TABS = {
  SEASON_WORKFLOW: {
    label: 'Season Workflow',
    title: 'Move from plan to delivery with one clear flow.',
    text: 'Milestones, owners, and deadlines stay visible across the season.',
    stats: ['6 phases', '1 timeline', '0 blind spots']
  },
  GOVERNANCE: {
    label: 'Governance',
    title: 'Keep decisions auditable and fast.',
    text: 'Approvals, disputes, and sign-offs are logged and easy to review.',
    stats: ['Approval queue', 'Decision log', 'Comment trail']
  },
  EXECUTION: {
    label: 'Execution',
    title: 'Track field activity in real time.',
    text: 'Visits, inspections, and pickups update one shared control tower.',
    stats: ['Live tasks', 'Issue flags', 'Pickup board']
  }
};

const PHASE_MODULES = [
  {
    key: 'DIAGNOSTIC',
    name: 'Diagnostic',
    subtitle: 'Baseline and mapping',
    pace: 'Weeks 1-2',
    title: 'Assess readiness quickly',
    outcomes: ['Run stakeholder surveys', 'Capture baseline risks'],
    mockLabel: 'Responses',
    mockValue: '72%',
    mockBars: ['72%', '64%', '78%'],
    metrics: [
      { label: 'Stakeholders mapped', value: '38' },
      { label: 'Risk flags', value: '6' }
    ]
  },
  {
    key: 'DESIGN',
    name: 'Design',
    subtitle: 'Planning and ownership',
    pace: 'Weeks 3-4',
    title: 'Build actionable plans',
    outcomes: ['Assign owners and due dates', 'Draft partner agreements'],
    mockLabel: 'Open Tasks',
    mockValue: '14',
    mockBars: ['84%', '58%', '66%'],
    metrics: [
      { label: 'Tasks assigned', value: '24' },
      { label: 'Agreements drafted', value: '9' }
    ]
  },
  {
    key: 'CHECK_CHOOSE',
    name: 'Check/Choose',
    subtitle: 'Partner selection',
    pace: 'Week 5',
    title: 'Select partners with evidence',
    outcomes: ['Score readiness', 'Lock roster with approvals'],
    mockLabel: 'Roster',
    mockValue: 'Pending',
    mockBars: ['62%', '79%', '49%'],
    metrics: [
      { label: 'Readiness scored', value: '16' },
      { label: 'Roster lock requests', value: '3' }
    ]
  },
  {
    key: 'EXECUTE_EMPOWER',
    name: 'Execute/Empower',
    subtitle: 'Field delivery',
    pace: 'Weeks 6-12',
    title: 'Deliver with control',
    outcomes: ['Log visits and inspections', 'Manage pickup schedules'],
    mockLabel: 'Pickups',
    mockValue: '9',
    mockBars: ['91%', '67%', '83%'],
    metrics: [
      { label: 'Visits logged', value: '43' },
      { label: 'Pickup issues', value: '4' }
    ]
  },
  {
    key: 'FORTIFY',
    name: 'Fortify',
    subtitle: 'Performance review',
    pace: 'Weeks 13-14',
    title: 'Review and stabilize outcomes',
    outcomes: ['Track KPI movement', 'Capture lessons and fixes'],
    mockLabel: 'Resolved',
    mockValue: '11',
    mockBars: ['74%', '82%', '69%'],
    metrics: [
      { label: 'KPIs improved', value: '8/12' },
      { label: 'Corrective actions', value: '11' }
    ]
  },
  {
    key: 'FADE',
    name: 'Fade',
    subtitle: 'Handover and continuity',
    pace: 'Week 15+',
    title: 'Handover with confidence',
    outcomes: ['Complete handover checklist', 'Score maturity level'],
    mockLabel: 'Maturity',
    mockValue: '4.1/5',
    mockBars: ['81%', '88%', '73%'],
    metrics: [
      { label: 'Checklist complete', value: '92%' },
      { label: 'Support level', value: 'Light' }
    ]
  }
];

export default function LandingPage() {
  const [activeValue, setActiveValue] = useState('SEASON_WORKFLOW');
  const [activePhase, setActivePhase] = useState('DIAGNOSTIC');
  const [contactForm, setContactForm] = useState({ firstName: '', email: '' });
  const [contactMessage, setContactMessage] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const valueTab = VALUE_TABS[activeValue];
  const phase = useMemo(() => PHASE_MODULES.find((item) => item.key === activePhase) || PHASE_MODULES[0], [activePhase]);

  function onSubmitContact(event) {
    event.preventDefault();
    if (!contactForm.firstName.trim() || !contactForm.email.trim()) {
      setContactMessage('Please enter first name and email.');
      return;
    }
    setContactMessage('Thanks. We will contact you shortly.');
    setContactForm({ firstName: '', email: '' });
  }

  return (
    <div className="landing-shell">
      <div className="landing-motion-blob landing-motion-blob-a" />
      <div className="landing-motion-blob landing-motion-blob-b" />

      <header className="landing-header-wrap">
        <nav className="landing-nav-pill">
          <a href="#top" className="landing-brand">
            ENKA
          </a>

          <div className="landing-nav-links">
            <a href="#about">About</a>
            <a href="#solutions">Solutions</a>
            <a href="#contact">Contact</a>
          </div>

          <Link className="btn btn-primary landing-login-btn" to="/auth">
            Dashboard Login
          </Link>

          <button
            type="button"
            className="landing-mobile-menu-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((current) => !current)}
          >
            <span />
            <span />
            <span />
          </button>

          <div className={mobileMenuOpen ? 'landing-mobile-menu open' : 'landing-mobile-menu'}>
            <a href="#about" onClick={() => setMobileMenuOpen(false)}>
              About
            </a>
            <a href="#solutions" onClick={() => setMobileMenuOpen(false)}>
              Solutions
            </a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)}>
              Contact
            </a>
            <Link className="btn btn-primary landing-mobile-login" to="/auth" onClick={() => setMobileMenuOpen(false)}>
              Dashboard Login
            </Link>
          </div>
        </nav>
      </header>

      <main id="top" className="landing-main">
        <section className="landing-section landing-hero landing-screen landing-scroll-target" id="about">
          <div className="landing-hero-copy">
            <h1>
              We&apos;re building structure for agricultural <span>commodity clusters in Africa</span>.
            </h1>
            <p>One control tower for planning, governance, and field execution.</p>
            <div className="landing-hero-actions">
              <a href="#value" className="btn btn-primary">
                Learn more
              </a>
              <a href="#contact" className="landing-text-link">
                Request a demo →
              </a>
            </div>
          </div>

          <div className="landing-hero-visual">
            <div className="landing-photo-frame" />
            <div className="landing-hero-image-wrap">
              <img src={heroEnkaImage} alt="ENKA product overview" className="landing-hero-image" />
            </div>
          </div>
        </section>

        <section className="landing-section landing-value landing-screen landing-scroll-target" id="value">
          <h2>
            Unifying & scaling <span>every stakeholder</span> in the cluster.
          </h2>

          <div className="landing-pill-tabs" role="tablist" aria-label="Value tabs">
            {Object.entries(VALUE_TABS).map(([key, item]) => (
              <button
                key={key}
                className={activeValue === key ? 'landing-pill-tab active' : 'landing-pill-tab'}
                type="button"
                onClick={() => setActiveValue(key)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <article className="landing-value-panel" key={activeValue}>
            <h3>{valueTab.title}</h3>
            <p>{valueTab.text}</p>
            <div className="landing-stat-chips">
              {valueTab.stats.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </article>
        </section>

        <section className="landing-section landing-solutions landing-screen landing-scroll-target" id="solutions">
          <div className="landing-solutions-left">
            <p className="eyebrow">Solutions</p>
            <h2>Six modules. One operating rhythm.</h2>
            <div className="landing-phase-list" role="tablist" aria-label="Phase modules">
              {PHASE_MODULES.map((module, index) => (
                <button
                  key={module.key}
                  type="button"
                  className={activePhase === module.key ? 'landing-phase-btn active' : 'landing-phase-btn'}
                  onClick={() => setActivePhase(module.key)}
                >
                  <span className="landing-phase-btn-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="landing-phase-btn-copy">
                    <strong>{module.name}</strong>
                    <small>{module.subtitle}</small>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <article className="landing-solutions-right" key={phase.key}>
            <div className="landing-solutions-meta">
              <span className="landing-phase-pill">{phase.name}</span>
              <span className="landing-phase-pill landing-phase-pill-muted">{phase.pace}</span>
            </div>
            <h3>{phase.title}</h3>
            <ul className="landing-outcome-list">
              {phase.outcomes.map((outcome) => (
                <li key={outcome}>{outcome}</li>
              ))}
            </ul>
            <div className="landing-solutions-metrics">
              {phase.metrics.map((metric) => (
                <article key={metric.label}>
                  <p>{metric.label}</p>
                  <strong>{metric.value}</strong>
                </article>
              ))}
            </div>
            <div className="landing-widget-mock">
              <span>{phase.mockLabel}</span>
              <strong>{phase.mockValue}</strong>
              <div className="landing-widget-bars">
                {phase.mockBars.map((barWidth, index) => (
                  <span key={`${barWidth}-${index}`} style={{ width: barWidth }} />
                ))}
              </div>
            </div>
          </article>
        </section>

        <section className="landing-section landing-cta-band landing-screen landing-scroll-target" id="contact">
          <article className="landing-cta-card">
            <div>
              <h2>Start coordinating with ENKA.</h2>
              <a href="mailto:communications@genactafrica.org" className="landing-text-link">
                Contact Sales →
              </a>
            </div>

            <form className="landing-cta-form" onSubmit={onSubmitContact}>
              <label>
                First name
                <input
                  value={contactForm.firstName}
                  onChange={(event) => setContactForm((prev) => ({ ...prev, firstName: event.target.value }))}
                />
              </label>
              <label>
                Email address
                <input
                  type="email"
                  value={contactForm.email}
                  onChange={(event) => setContactForm((prev) => ({ ...prev, email: event.target.value }))}
                />
              </label>
              <button type="submit" className="btn btn-primary">
                Submit
              </button>
              {contactMessage ? <p className="form-message">{contactMessage}</p> : null}
            </form>
          </article>
        </section>
      </main>

      <footer className="landing-footer">
        <div>
          <h4>ENKA</h4>
          <p>Operational structure for stronger commodity clusters.</p>
        </div>
        <div>
          <h5>Company</h5>
          <a href="#about">About</a>
          <a href="#contact">Careers</a>
        </div>
        <div>
          <h5>Solutions</h5>
          <a href="#solutions">Season Workflow</a>
          <a href="#solutions">Governance</a>
          <a href="#solutions">Execution</a>
        </div>
        <div>
          <h5>Contact</h5>
          <p>Mbeya, Tanzania</p>
          <a href="mailto:services@360connects.co.tz">services@360connects.co.tz</a>
          <p className="landing-socials"></p>
        </div>
      </footer>
    </div>
  );
}
