import Link from 'next/link';
import FallbackImage from '@/components/FallbackImage';
import { FEATURED_RESEARCH, FEATURED_RESEARCH_HEADING, FEATURED_RESEARCH_INTRO } from '@/lib/featured-research';

export default function FeaturedResearch() {
  return (
    <section className="section on-sunk">
      <div className="container">
        <div className="section-head" data-rule data-reveal>
          <h2>{FEATURED_RESEARCH_HEADING}</h2>
          <p className="lead">{FEATURED_RESEARCH_INTRO}</p>
        </div>
        <div className="grid-2" data-reveal-stagger>
          {FEATURED_RESEARCH.map((publication) => (
            <article className="feature-block" key={publication.slug}>
              <div className="photo-block ratio-16x10">
                <FallbackImage src={publication.image} alt={publication.imageAlt} loading="lazy" />
                <span className="mark">{publication.label}</span>
              </div>
              <h3>{publication.title}</h3>
              <p>{publication.summary}</p>
              {publication.url && (
                <a href={publication.url} className="card-link" target="_blank" rel="noopener noreferrer">
                  Read on {publication.publisher} <span aria-hidden="true">&#8599;</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              )}
            </article>
          ))}
        </div>
        <div className="list-actions">
          <Link href="/portfolio" className="btn btn-outline">View Research Portfolio</Link>
        </div>
      </div>
    </section>
  );
}
