import * as prismic from '@prismicio/client';
import { createClient, repositoryName } from './prismicio';
import { BLOG_POSTS, PUBLICATIONS } from './mock-content';
import type {
  BlogPost,
  BlogPostSummary,
  Publication,
  PublicationSummary,
  PillarCategory,
  PostBlock,
  PublicationCategory,
} from './blog-types';

/**
 * Content fetch layer. News uses Prismic when a repository is configured.
 * Publications fall back to the local portfolio list until at least one is
 * published in Prismic. Every caller depends only on these signatures and blog-types.
 */

const usePrismic = Boolean(repositoryName);

/** Placeholder articles still published in Prismic that the site no longer shows. */
const HIDDEN_POSTS = new Set([
  'downscaling-climate-models-local-policy',
  'climate-finance-closing-the-gap',
  'future-of-solar-energy-east-africa',
  'groundwater-depletion-arid-basins',
  'climate-resilient-agriculture-smallholder-farmers',
  'financing-off-grid-energy-transition',
  'wash-governance-in-arid-zones',
]);

/** Entries that moved to the blog but may still be published in the Prismic portfolio. */
const HIDDEN_PUBLICATIONS = new Set(['africa-water-policy-moment']);

/**
 * Articles kept in lib/mock-content.ts always show, and take precedence over any
 * Prismic copy. Remove an entry there to manage it in Prismic again.
 */
function findLocalPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export async function getBlogPosts(): Promise<BlogPostSummary[]> {
  if (!usePrismic) return BLOG_POSTS.map(stripBody);

  const client = createClient();
  const docs = await client.getAllByType('blog_post', {
    orderings: [{ field: 'my.blog_post.date', direction: 'desc' }],
  });
  const fromPrismic = docs
    .filter((doc) => !HIDDEN_POSTS.has(doc.uid) && !findLocalPost(doc.uid))
    .map(toSummary);
  return [...BLOG_POSTS.map(stripBody), ...fromPrismic].sort(
    (a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0),
  );
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  if (HIDDEN_POSTS.has(slug)) return null;
  const local = findLocalPost(slug);
  if (!usePrismic || local) return local ?? null;

  const client = createClient();
  try {
    const doc = await client.getByUID('blog_post', slug);
    return toBlogPost(doc);
  } catch (error) {
    if (error instanceof prismic.NotFoundError) return null;
    throw error;
  }
}

export async function getPublications(): Promise<PublicationSummary[]> {
  if (!usePrismic) return PUBLICATIONS;

  const client = createClient();
  const docs = await client.getAllByType('research_publication', {
    orderings: [
      { field: 'my.research_publication.publication_date', direction: 'desc' },
      { field: 'document.first_publication_date', direction: 'asc' },
    ],
  });
  if (docs.length === 0) return PUBLICATIONS;
  return docs.filter((doc) => !HIDDEN_PUBLICATIONS.has(doc.uid)).map(toPublicationSummary);
}

export async function getPublication(slug: string): Promise<Publication | null> {
  if (HIDDEN_PUBLICATIONS.has(slug)) return null;
  if (!usePrismic) return PUBLICATIONS.find((pub) => pub.slug === slug) ?? null;

  const client = createClient();
  const published = await client.getByType('research_publication', { pageSize: 1 });
  if (published.results.length === 0) {
    return PUBLICATIONS.find((publication) => publication.slug === slug) ?? null;
  }
  try {
    const doc = await client.getByUID('research_publication', slug);
    return toPublication(doc);
  } catch (error) {
    if (error instanceof prismic.NotFoundError) return null;
    throw error;
  }
}

function stripBody(post: BlogPost): BlogPostSummary {
  const {
    body: _body,
    author: _author,
    authorRole: _authorRole,
    leadImageLabel: _leadImageLabel,
    keyTakeaways: _keyTakeaways,
    sidebarStats: _sidebarStats,
    references: _references,
    ...summary
  } = post;
  return summary;
}

function asText(field: prismic.RichTextField): string {
  return prismic.asText(field) ?? '';
}

function formatDate(isoDate: string | null): string {
  if (!isoDate) return '';
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toSummary(doc: any): BlogPostSummary {
  const data = doc.data;
  return {
    slug: doc.uid,
    title: asText(data.title),
    category: data.category ?? '',
    categoryFilter: (data.category_filter ?? 'energy') as PillarCategory,
    date: formatDate(data.date),
    readTime: data.read_time ?? '',
    excerpt: asText(data.excerpt),
    featured: Boolean(data.featured),
    imageUrl: data.hero_image?.url || undefined,
    imageAlt: data.hero_image?.alt || asText(data.title),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toBlogPost(doc: any): BlogPost {
  const data = doc.data;
  return {
    ...toSummary(doc),
    author: data.author_name ?? '',
    authorRole: data.author_role ?? '',
    leadImageLabel: data.lead_image_label || data.hero_image?.alt || asText(data.title),
    body: toBody(data.body ?? []),
    keyTakeaways: (data.key_takeaways ?? [])
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((item: any) => item.text)
      .filter(Boolean),
    sidebarStats: (data.sidebar_stats ?? [])
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((item: any) => ({ title: item.title ?? '', value: item.value ?? '', body: item.body ?? '' })),
    references: (data.references ?? [])
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((item: any, index: number) => ({
        id: index + 1,
        text: item.text ?? '',
        url: item.url?.url,
      })),
  };
}

// Existing repositories may use either a Rich Text body or the legacy Slice Zone.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toBody(nodes: any[]): PostBlock[] {
  if (nodes.length > 0 && 'slice_type' in nodes[0]) {
    return nodes.map(toPostBlock).filter((block): block is PostBlock => block !== null);
  }

  return nodes.flatMap((node, index): PostBlock[] => {
    const text = node.text ?? '';
    if (node.type === 'heading2' || node.type === 'heading3') {
      return [{ type: 'heading', text }];
    }
    if (node.type === 'paragraph' && text) {
      return [{ type: index === 0 ? 'lead' : 'paragraph', text }];
    }
    if (node.type === 'image') {
      return [{
        type: 'figure',
        caption: node.alt ?? '',
        markLabel: node.alt ?? '',
        imageUrl: node.url,
        imageAlt: node.alt ?? '',
      }];
    }
    return [];
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toPostBlock(slice: any): PostBlock | null {
  switch (slice.slice_type) {
    case 'lead':
      return {
        type: 'lead',
        opener: slice.primary.opener || undefined,
        text: asText(slice.primary.text),
      };
    case 'signoff':
      return { type: 'signoff', text: asText(slice.primary.text) };
    case 'blockquote':
      return { type: 'blockquote', text: slice.primary.text ?? '' };
    case 'figure':
      return {
        type: 'figure',
        caption: slice.primary.caption ?? '',
        markLabel: slice.primary.image?.alt || slice.primary.caption || '',
        imageUrl: slice.primary.image?.url || undefined,
        imageAlt: slice.primary.image?.alt || slice.primary.caption || '',
      };
    case 'callout':
      return {
        type: 'callout',
        title: slice.primary.title ?? '',
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        paragraphs: (slice.items ?? []).map((item: any) => ({
          term: item.term || undefined,
          text: item.text ?? '',
        })),
      };
    case 'text_block':
      return slice.primary.style === 'heading'
        ? { type: 'heading', text: asText(slice.primary.content) }
        : { type: 'paragraph', text: asText(slice.primary.content) };
    default:
      return null;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toPublicationSummary(doc: any): PublicationSummary {
  const data = doc.data;
  const url = prismic.asLink(data.document) || undefined;
  return {
    slug: doc.uid,
    title: asText(data.title),
    description: asText(data.description),
    // 'circular_economy' is the retired key for Cross-cutting Themes; keep old Prismic documents working.
    category: (data.category === 'circular_economy' ? 'cross_cutting' : (data.category ?? 'energy')) as PublicationCategory,
    type: data.publication_type ?? '',
    publisher: data.publisher || hostLabel(url),
    url,
  };
}

/** "https://www.odi.org/en/..." -> "odi.org", used when no publisher is set. */
function hostLabel(url: string | undefined): string {
  if (!url) return '';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toPublication(doc: any): Publication {
  return toPublicationSummary(doc);
}
