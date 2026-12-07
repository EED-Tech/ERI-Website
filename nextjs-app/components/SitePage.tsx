import * as prismic from '@prismicio/client';
import { PrismicRichText } from '@prismicio/react';
import Link from 'next/link';
import FallbackImage from '@/components/FallbackImage';
import HeroImage from '@/components/HeroImage';
import HeroSlideshow from '@/components/HeroSlideshow';
import ContactForm from '@/components/forms/ContactForm';
import InquiryForm from '@/components/forms/InquiryForm';
import MilestonesTimeline from '@/components/MilestonesTimeline';
import PartnersSection from '@/components/PartnersSection';
import SocialLinks from '@/components/SocialLinks';
import TypingHeading from '@/components/TypingHeading';
import TeamSection from '@/components/team/TeamSection';
import NewsIndexClient from '@/app/news/NewsIndexClient';
import PortfolioIndexClient from '@/app/portfolio/PortfolioIndexClient';
import { getBlogPosts, getPublications } from '@/lib/cms';
import type { TeamMember } from '@/lib/team-data';
import { linkResolver } from '@/lib/prismicio';
import { CONTACT, CONTACT_PHONE_HREF } from '@/lib/contact-info';
import { PILLARS, type PillarSlug } from '@/lib/pillars-data';
import { Fragment } from 'react';

// Prismic custom types are deliberately kept as JSON so editors can manage
// their models without a generated type file. The boundary is this renderer.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Content = any;

function value(field: Content): string {
  if (typeof field === 'string') return field;
  if (Array.isArray(field) && field.length) return prismic.asText(field as prismic.RichTextField) || '';
  return '';
}

function href(field: Content, fallback = '#'): string {
  if (field?.link_type === 'Document' && field?.type === 'site_page') return linkResolver(field);
  return prismic.asLink(field) || fallback;
}

/**
 * Banner image used when a page's Prismic hero has no Background image set.
 * Setting an image in Prismic always takes precedence.
 */
const DEFAULT_HERO_IMAGES: Record<string, string> = {
  news: '/assets/hero/hero-news-dam.jpg',
  wash: '/assets/hero/hero-wash.jpg',
  energy: '/assets/hero/hero-energy.jpg',
  climate: '/assets/hero/hero-climate.jpg',
  agriculture: '/assets/hero/hero-agriculture.jpg',
  contact: '/assets/hero/hero-contact-phone.jpg',
};

/**
 * Banner images that replace whatever is set in Prismic. The team page's
 * Prismic image (a group photo) has been retired in favour of a landscape
 * without people; remove the entry here to hand control back to Prismic.
 */
const BREAKER_IMAGE_OVERRIDES: Record<string, string> = {
  home: '/assets/hero/hero-home-solar-irrigation.jpg',
};

/** Crop focus for banners where the default (35% down) puts the headline over faces. */
const HERO_IMAGE_POSITIONS: Record<string, string> = {
  contact: 'center 20%',
};

/** Current team portraits shared by Prismic and fallback pages, keyed by member id. */
const TEAM_PHOTO_OVERRIDES: Record<string, string> = {
  'ida-githu': '/assets/team/ida-githu-gray.jpg',
  'elmah-odhiambo': '/assets/team/elmah-odhiambo-gray.jpg',
  'winnie-musivo': '/assets/team/winnie-musivo-gray.jpg',
  'abigael-okoko': '/assets/team/abigael-okoko-gray.jpg',
  'cheikh-mbodji': '/assets/team/cheikh-mbodji-gray.jpg',
  'carl-ngaira': '/assets/team/carl-ngaira-gray.jpg',
};

const HERO_IMAGE_OVERRIDES: Record<string, string> = {
  team: '/assets/hero/hero-team-gold.jpg',
  'what-we-do': '/assets/hero/hero-whatwedo-ecology.jpg',
  portfolio: '/assets/hero/hero-geothermal-station.jpg',
  about: '/assets/hero/hero-about-aerial.jpg',
  news: '/assets/hero/hero-geothermal-station.jpg',
  contact: '/assets/hero/hero-contact-phone.jpg',
};

/** Pillar slug for a card title, e.g. "Climate Change" -> climate. */
function pillarSlug(title: string): PillarSlug {
  return String(title).toLowerCase().replace(/ change$/, '') as PillarSlug;
}

function imageUrl(field: Content, fallback = ''): string {
  return field?.url || fallback;
}

/**
 * Slides for the home hero from the Prismic "Home hero slideshow" group.
 * Prismic serves images through imgix, so editors can upload full-size
 * originals and we request a 2560px-wide version. Falls back to the bundled
 * defaults when no slide images are set.
 */
function heroSlides(items: Content[] | undefined) {
  const slides = (items || [])
    .map((item) => item?.image)
    .filter((img) => img?.url)
    .map((img) => {
      const url = new URL(img.url);
      url.searchParams.set('w', '2560');
      url.searchParams.set('q', '80');
      return { src: url.toString(), position: 'center' };
    });
  return slides.length ? slides : undefined;
}

function Rich({ field }: { field: Content }) {
  return Array.isArray(field) && field.length ? <PrismicRichText field={field as prismic.RichTextField} /> : null;
}

function Action({ label, destination, className = 'btn btn-primary' }: {
  label: string; destination: Content; className?: string;
}) {
  if (!label) return null;
  return <Link href={href(destination)} className={className}>{label}</Link>;
}

export default async function SitePage({ doc }: { doc: Content }) {
  const slices: Content[] = doc.data.slices || [];
  const needsNews = slices.some((slice) => slice.slice_type === 'news_list');
  const needsPublications = slices.some((slice) => slice.slice_type === 'publication_list');
  const [posts, publications] = await Promise.all([
    needsNews ? getBlogPosts() : Promise.resolve([]),
    needsPublications ? getPublications() : Promise.resolve([]),
  ]);

  return <>{slices.map((slice, index) => {
    const p = slice.primary || {};
    const items: Content[] = p.entries || slice.items || [];
    const key = slice.id || index;
    switch (slice.slice_type) {
      case 'hero':
        return <section key={key} className={`${p.home_style ? 'hero hero--image' : 'page-head page-head--image'} on-image`}>
          {p.home_style && <HeroSlideshow slides={heroSlides(p.slides)} />}
          {!p.home_style && (() => {
            const src = HERO_IMAGE_OVERRIDES[doc.uid] || imageUrl(p.image, DEFAULT_HERO_IMAGES[doc.uid]);
            return src ? <HeroImage src={src} priority={index === 0} style={HERO_IMAGE_POSITIONS[doc.uid] ? { objectPosition: HERO_IMAGE_POSITIONS[doc.uid] } : undefined} /> : null;
          })()}
          <div className="container"><div className={p.home_style ? 'hero-grid' : undefined}><div className="hero-enter">
            <h1>{value(p.heading)}</h1>
            <div className="lead"><Rich field={p.body} /></div>
            <Action label={p.button_label} destination={p.button_link} />
          </div>
          {p.home_style && p.metrics?.length > 0 && <aside className="hero-meta">{p.metrics.map((metric: Content, i: number) => <div className="hero-meta-item" key={i}><span className="hero-meta-value" data-count>{metric.value}</span><span className="hero-meta-key">{metric.label}</span></div>)}</aside>}
          </div></div>
          {p.home_style && p.tags?.length > 0 && <div className="container"><div className="hero-strip" data-reveal-stagger>{p.tags.map((tag: Content, i: number) => <span key={i}>{tag.label}</span>)}</div></div>}
        </section>;
      case 'text_image':
        return <section key={key} className="section on-paper"><div className="container">
          <div className="text-full" data-reveal>
            <h2>{value(p.heading)}</h2><Rich field={p.body} />
            <Action label={p.button_label} destination={p.button_link} className="btn btn-outline" />
          </div>
        </div></section>;
      case 'text_columns':
        return <section key={key} className="section on-paper"><div className="container">
          <div className="section-head" data-rule data-reveal><h2>{value(p.heading)}</h2><div className="lead"><Rich field={p.intro} /></div></div>
          {(p.left_body?.length > 0 || p.right_body?.length > 0) && <div className="split" data-reveal><div><Rich field={p.left_body} /></div><div><Rich field={p.right_body} /></div></div>}
        </div></section>;
      case 'card_grid':
        if (doc.uid === 'home' && ['recent flagship studies', 'recent eri projects'].includes(value(p.heading).toLowerCase())) {
          return (
            <section key={key} className="section on-sunk">
              <div className="container">
                <div className="section-head" data-rule data-reveal>
                  <h2>Recent flagship studies</h2>
                  <p className="lead">
                    In-depth studies driving sustainable transformation across critical sectors.
                  </p>
                </div>
                <div className="grid-2" data-reveal-stagger>
                  <article className="feature-block">
                    <div className="photo-block ratio-16x10">
                      <FallbackImage
                        src="/assets/research/water-resilience.jpg"
                        alt="Urban Water Resilience Index 2024"
                        loading="lazy"
                      />
                      <span className="mark">Water Infrastructure</span>
                    </div>
                    <h3>Urban Water Resilience Index 2024</h3>
                    <p>
                      A comprehensive analysis of water infrastructure stability in rapidly urbanizing
                      regions.
                    </p>
                    <Link href="/portfolio" className="card-link">
                      Learn More &rarr;
                    </Link>
                  </article>
                  <article className="feature-block">
                    <div className="photo-block ratio-16x10">
                      <FallbackImage
                        src="/assets/research/rural-solar.jpg"
                        alt="Decentralized Solar for Rural Industry"
                        loading="lazy"
                      />
                      <span className="mark">Off-Grid Solar</span>
                    </div>
                    <h3>Decentralized Solar for Rural Industry</h3>
                    <p>
                      Evaluating the economic impact of off-grid renewable energy on local manufacturing
                      hubs.
                    </p>
                    <Link href="/portfolio" className="card-link">
                      Learn More &rarr;
                    </Link>
                  </article>
                </div>
              </div>
            </section>
          );
        }
        return <section key={key} className={`section ${p.background === 'sunk' ? 'on-sunk' : 'on-paper'}`}><div className="container">
          <div className="section-head" data-rule data-reveal><h2>{value(p.heading)}</h2><div className="lead"><Rich field={p.intro} /></div></div>
          <div className={p.columns === 'two' ? 'grid-2' : 'grid-3'} data-reveal-stagger>
            {items.map((item, i) => <article className="feature-block" key={i}>
              {item.image?.url && <div className="photo-block ratio-16x10"><FallbackImage src={item.image.url} alt={item.image.alt || item.title || ''} loading="lazy" />{item.label && <span className="mark">{item.label}</span>}</div>}
              <h3>{item.title}</h3><Rich field={item.body} />
              <Action label={item.button_label} destination={item.button_link} className="card-link" />
            </article>)}
          </div>
        </div></section>;
      case 'link_list':
        return <section key={key} className="section on-paper"><div className="container">
          <div className="section-head" data-rule data-reveal><h2>{value(p.heading)}</h2><div className="lead"><Rich field={p.intro} /></div></div>
          <div className="index-list" data-reveal-stagger>{items.map((item, i) => <div className="index-row pillar-row" key={i}>
            <div><h3>{item.title}</h3><Rich field={item.body} /></div>
            <div className="actions"><Action label={item.button_label || 'Explore →'} destination={item.button_link} className="card-link" /></div>
          </div>)}</div>
        </div></section>;
      case 'stats':
        return <section key={key} className="impact-band"><div className="container">{value(p.heading) && <h2 className="band-title">{value(p.heading)}</h2>}<div className="stats-grid" data-reveal-stagger>
          {items.map((item, i) => <div className="stat" key={i}><div className="stat-num" data-count>{item.value}</div><div className="stat-label">{item.label}</div></div>)}
        </div>{p.source && <p className="stats-source">{p.source}</p>}</div></section>;
      case 'image_link_grid':
        return <section key={key} className="section-tight on-paper"><div className="container">
          <div className="section-head" data-rule data-reveal><h2>{value(p.heading)}</h2><div className="lead"><Rich field={p.intro} /></div></div>
          <div className="artistic-fieldwork-grid" data-reveal-stagger>{items.map((item, i) => <Link href={href(item.destination)} className="fieldwork-card" key={i}>
            <FallbackImage src={imageUrl(item.image)} alt={item.image?.alt || item.title || ''} loading="lazy" /><div className="card-overlay"><h3>{item.title}</h3></div>
          </Link>)}</div>
        </div></section>;
      case 'pillar_cards':
        return <section key={key} className="section on-sunk"><div className="container">
          <div className="section-head" data-rule data-reveal><h2>{value(p.heading)}</h2><div className="lead"><Rich field={p.intro} /></div></div>
          <div className="artistic-pillar-grid" data-reveal-stagger>{items.map((item, i) => <div className="artistic-pillar-card" key={i}>
            <div className="artistic-pillar-media"><FallbackImage src={imageUrl(item.image)} alt={item.image?.alt || item.title || ''} loading="lazy" />
              {item.badge && <span className="media-badge">{item.badge}</span>}{item.stat && <span className="stat-chip">{item.stat}</span>}</div>
            <div className="artistic-pillar-body"><div className="artistic-pillar-head"><h3>{item.title}</h3></div>
              <Rich field={item.body} /><Link href={href(item.destination)} className="artistic-pillar-link">Explore Pillar →</Link></div>
          </div>)}</div>
        </div></section>;
      case 'work_cards':
        return <section key={key} className="section on-paper"><div className="container">
          <div className="section-head" data-rule data-reveal><h2>{value(p.heading)}</h2><div className="lead"><Rich field={p.intro} /></div></div>
          <div className="artistic-work-grid" data-reveal-stagger>{items.map((item, i) => <div className="work-card" key={i}>
            <div className="work-card-head"><span className="work-card-num">{String(i + 1).padStart(2, '0')}</span><h3>{item.title}</h3></div><Rich field={item.body} />
          </div>)}</div>
        </div></section>;
      case 'timeline':
        return <section key={key} className="impact-band" id="milestones"><div className="container"><h2 className="band-title">{value(p.heading)}</h2>
          <MilestonesTimeline />
        </div></section>;
      case 'pillar_accordion':
        return <section key={key} className="section on-paper"><div className="container">
          <div className="section-head" data-rule data-reveal><h2>{value(p.heading)}</h2><div className="lead"><Rich field={p.intro} /></div></div>
          <div className="pillar-accordion" data-reveal>{items.map((item, i) => <Fragment key={i}>
            <input type="radio" name={`pillar-panel-${key}`} id={`pillar-panel-${key}-${i}`} className="pillar-panel-input" defaultChecked={i === 0} />
            <label htmlFor={`pillar-panel-${key}-${i}`} className="pillar-panel" style={{ backgroundImage: `url('${imageUrl(item.image)}')` }}>
              <span className="pillar-panel-tab">{item.title}</span><div className="pillar-panel-detail"><h3>{item.title}</h3>{PILLARS[pillarSlug(item.title)]?.tagline ? <p className="hero-tagline">{PILLARS[pillarSlug(item.title)].tagline}</p> : <Rich field={item.body} />}
                <Link href={href(item.destination)} className="artistic-pillar-link">Explore Pillar →</Link></div>
            </label>
          </Fragment>)}</div>
        </div></section>;
      case 'quote': {
        const breakerSrc = BREAKER_IMAGE_OVERRIDES[doc.uid] || p.image?.url;
        return <Fragment key={key}>
          <section className="breaker on-image">
            {breakerSrc && <HeroImage src={breakerSrc} priority={false} />}
            <div className="container"><TypingHeading text={value(p.heading)} /></div>
          </section>
          {doc.uid === 'home' && <PartnersSection />}
        </Fragment>;
      }
      case 'call_to_action':
        return <section key={key} className="section-tight on-paper"><div className="container"><div className="cta-band" data-reveal>
          <div><h2>{doc.uid === 'what-we-do' && value(p.heading) === 'Commission research with us' ? 'Collaborate with us.' : value(p.heading)}</h2><Rich field={p.body} /></div>
          <Action label={p.button_label} destination={p.button_link} />
        </div></div></section>;
      case 'contact':
        return <section key={key} className="section on-paper"><div className="container"><div className="contact-grid" data-reveal>
          <div className="form-panel"><h2 className="panel-title">{value(p.heading) || 'Send us a message'}</h2><ContactForm /></div>
          <div className="office-panel"><h2>{p.office_heading || 'Find us'}</h2><Rich field={p.body} />
            <div className="office-item"><span className="lbl">Address</span><address>{CONTACT.organization}{CONTACT.addressLines.map((line) => <Fragment key={line}><br />{line}</Fragment>)}</address></div>
            <div className="office-item"><span className="lbl">Telephone</span><address><a href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT.phone}</a></address></div>
            <div className="office-item"><span className="lbl">Email</span><address><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></address></div>
            <div className="office-item"><span className="lbl">Follow us</span><SocialLinks /></div>
          </div>
        </div></div></section>;
      case 'inquiry':
        return <section key={key} className="section on-sunk"><div className="container"><div className="split" data-reveal>
          <div><h2>{value(p.heading)}</h2><div className="lead"><Rich field={p.body} /></div></div>
          <div className="form-panel"><InquiryForm /></div>
        </div></div></section>;
      case 'team': {
        const members: TeamMember[] = items.filter((item) => item.name).map((item) => {
          const id = item.id || item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          return {
          id,
          initials: item.initials || item.name.split(' ').map((part: string) => part[0]).join('').slice(0, 2),
          name: item.name, role: item.role || '', photo: TEAM_PHOTO_OVERRIDES[id] || imageUrl(item.photo),
          linkedin: href(item.linkedin, '') || undefined, scholar: href(item.scholar, '') || undefined,
          bio: Array.isArray(item.bio) ? item.bio.filter((node: Content) => node.type === 'paragraph').map((node: Content) => node.text) : [],
          };
        });
        return <TeamSection key={key} members={members} />;
      }
      case 'news_list':
        return <NewsIndexClient key={key} posts={posts} />;
      case 'publication_list':
        return <PortfolioIndexClient key={key} publications={publications} />;
      default:
        return null;
    }
  })}</>;
}
