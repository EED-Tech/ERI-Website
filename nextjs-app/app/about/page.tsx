import type { Metadata } from 'next';
import Link from 'next/link';
import HeroImage from '@/components/HeroImage';
import SitePage from '@/components/SitePage';
import MilestonesTimeline from '@/components/MilestonesTimeline';
import AboutPillarCards from '@/components/AboutPillarCards';
import { getPageMetadata, getSitePage } from '@/lib/site-content';

const fallbackMetadata: Metadata = {
  title: 'About Us — EED Research Institute',
  description:
    'EED Research Institute is dedicated to pioneering ecological breakthroughs that inform policy and empower communities across the globe.',
};

export const generateMetadata = () => getPageMetadata('about', fallbackMetadata);

export default async function AboutPage() {
  const page = await getSitePage('about');
  if (page) return <SitePage doc={page} />;
  return (
    <>
      <section className="page-head page-head--image on-image">
        <HeroImage src="/assets/hero/hero-about-farm.jpg" />
        <div className="container">
          <div className="hero-enter">
            <h1>Bridging Science and Sustainability.</h1>
            <p className="lead">
              The EED Research Institute is dedicated to pioneering ecological breakthroughs that
              inform policy and empower communities across the globe.
            </p>
          </div>
        </div>
      </section>

      <section className="section-tight on-paper">
        <div className="container">
          <div className="section-head" data-rule data-reveal>
            <h2>Fieldwork across East and Sub-Saharan Africa</h2>
            <p className="lead">
              Applied research grounded in the communities and institutions our findings are
              meant to serve.
            </p>
          </div>
          <div className="artistic-fieldwork-grid" data-reveal-stagger>
            <Link href="/what-we-do/wash" className="fieldwork-card">
              <img src="/assets/about/wash-field.jpg" alt="WASH Fieldwork" />
              <div className="card-overlay">
                <h3>WASH</h3>
              </div>
            </Link>
            <Link href="/what-we-do/energy" className="fieldwork-card">
              <img src="/assets/about/energy-field.jpg" alt="Energy Fieldwork" />
              <div className="card-overlay">
                <h3>Energy</h3>
              </div>
            </Link>
            <Link href="/what-we-do/climate" className="fieldwork-card">
              <img src="/assets/about/climate-field.jpg" alt="Climate Fieldwork" />
              <div className="card-overlay">
                <h3>Climate</h3>
              </div>
            </Link>
            <Link href="/what-we-do/agriculture" className="fieldwork-card">
              <img src="/assets/about/agriculture-field.jpg" alt="Agriculture Fieldwork" />
              <div className="card-overlay">
                <h3>Agriculture</h3>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="section on-sunk" id="thematic-areas">
        <div className="container">
          <div className="section-head" data-rule data-reveal>
            <h2>Four pillars, one interconnected mission</h2>
            <p className="lead">
              Our core thematic areas bring together empirical research, institutional analysis,
              and localized action.
            </p>
          </div>

          <AboutPillarCards />
        </div>
      </section>

      <section className="section on-paper" id="how-we-work">
        <div className="container">
          <div className="section-head" data-rule data-reveal>
            <h2>How we work</h2>
            <p className="lead">
              Four organizational competencies cut across every thematic area, from the evidence
              base through to implementation.
            </p>
          </div>

          <div className="artistic-work-grid" data-reveal-stagger>
            <div className="work-card">
              <div className="work-card-head">
                <span className="work-card-num">01</span>
                <h3>Integrated Systems Modeling &amp; Data Analytics</h3>
              </div>
              <p>
                We apply advanced geospatial mapping, AI-driven predictive models, and integrated
                resource nexus frameworks (Water-Energy-Food-Climate) to underpin every sector. We
                generate the granular, open-source evidence base required for scenario-testing,
                trade-off analysis, and strategic planning.
              </p>
            </div>

            <div className="work-card">
              <div className="work-card-head">
                <span className="work-card-num">02</span>
                <h3>Policy Architecture &amp; Institutional Capacity</h3>
              </div>
              <p>
                We translate technical evidence into actionable, enforceable frameworks. Our
                approach co-designs regulatory roadmaps, tariff structures, accountability
                mechanisms, and inter-ministerial coordination protocols across all sectors.
              </p>
            </div>

            <div className="work-card">
              <div className="work-card-head">
                <span className="work-card-num">03</span>
                <h3>Blended Finance &amp; Market Systems</h3>
              </div>
              <p>
                We bridge the gap between public mandates and private capital by structuring
                blended-finance vehicles, results-based financing (RBF), carbon/water credit
                mechanisms, and risk-mitigation instruments (guarantees, insurance).
              </p>
            </div>

            <div className="work-card">
              <div className="work-card-head">
                <span className="work-card-num">04</span>
                <h3>Human-Centered Design &amp; Adaptive Management</h3>
              </div>
              <p>
                We place end-users, vulnerable groups, and local communities at the core of every
                intervention. Using participatory co-creation, behavioral diagnostics, and
                gender-disaggregated data, we design solutions that are culturally appropriate and
                socially inclusive.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="impact-band" id="milestones">
        <div className="container">
          <h2 className="band-title">Institute Milestones</h2>
          <MilestonesTimeline />
        </div>
      </section>

      <section className="section on-paper">
        <div className="container">
          <div className="cta-band" data-reveal>
            <div>
              <h2>Become a Partner</h2>
              <p>
                We collaborate with organizations, institutions, and changemakers to accelerate
                sustainable solutions through research, innovation, and shared action. Join us in
                shaping a more sustainable future.
              </p>
            </div>
            <Link href="/contact" className="btn btn-primary">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
