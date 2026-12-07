import Link from 'next/link';
import FallbackImage from '@/components/FallbackImage';
import { ABOUT_PILLARS } from '@/lib/about-pillars';

export default function AboutPillarCards() {
  return (
    <div className="artistic-pillar-grid" data-reveal-stagger>
      {ABOUT_PILLARS.map((pillar) => (
        <div className="artistic-pillar-card" key={pillar.slug}>
          <div className="artistic-pillar-media">
            <FallbackImage src={pillar.image} alt={`${pillar.badge} Pillar`} loading="lazy" />
            <span className="media-badge">{pillar.badge}</span>
            <span className="stat-chip">{pillar.stat}</span>
          </div>
          <div className="artistic-pillar-body">
            <div className="artistic-pillar-head"><h3>{pillar.title}</h3></div>
            <p>{pillar.body}</p>
            <Link href={`/what-we-do/${pillar.slug}`} className="artistic-pillar-link">
              Explore Pillar &rarr;
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
