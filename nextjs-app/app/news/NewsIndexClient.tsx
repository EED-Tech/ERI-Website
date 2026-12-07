'use client';

import Link from 'next/link';
import FilterBar, { useFilterState } from '@/components/FilterBar';
import type { BlogPostSummary } from '@/lib/blog-types';

const TABS = [
  { value: 'all', label: 'All Blogs' },
  { value: 'climate', label: 'Climate Models' },
  { value: 'wash', label: 'WASH Security' },
  { value: 'energy', label: 'Energy Policy' },
  { value: 'agriculture', label: 'Agriculture' },
];

export default function NewsIndexClient({ posts }: { posts: BlogPostSummary[] }) {
  const items = posts.map((post) => ({
    ...post,
    category: post.categoryFilter,
    searchText: `${post.title} ${post.excerpt} ${post.category} ${post.date} ${post.readTime}`,
  }));

  const { activeCategory, setActiveCategory, query, setQuery, filtered } = useFilterState(items);

  // Only offer tabs for categories that have posts.
  const tabs = TABS.filter((tab) => tab.value === 'all' || items.some((post) => post.category === tab.value));

  return (
    <section className="section-tight on-paper" data-filter-root="news">
      <div className="container">
        <FilterBar
          tabs={tabs}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          query={query}
          onQueryChange={setQuery}
          searchId="news-search"
          searchLabel="Search insights"
          searchPlaceholder="Search insights"
        />

        <div className="article-list" data-reveal-stagger>
          {filtered.map((post) => (
            <article className="article-row" key={post.slug}>
              <div className="article-meta">
                <span className="cat">{post.category}</span>
                <span>{post.date}</span>
              </div>
              <div>
                <h3>
                  <Link href={`/news/${post.slug}`}>{post.title}</Link>
                </h3>
                <p>{post.excerpt}</p>
              </div>
              <span className="read-time">{post.readTime}</span>
            </article>
          ))}
        </div>

        <p className={`empty-state${filtered.length ? ' hidden' : ''}`}>
          {posts.length ? 'No insights match your search.' : 'No insights have been published yet.'}
        </p>
      </div>
    </section>
  );
}
