import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock, Calendar, ChevronRight } from 'lucide-react';
import { BlogBuyerPassBottomCard, BlogBuyerPassTopBanner, BlogInlineCheckCta } from '@/components/marketing/blog-buyer-pass-cta';
import { getPostBySlug, getAllSlugs, getAllPosts } from '@/lib/blog';
import { resolveVehicleFromText } from '@/lib/blog-vehicle';
import { splitArticleHtml } from '@/lib/split-article-html';
import { getModelEntry, modelPagePath, toSlug } from '@/lib/model-pages';
import type { Metadata } from 'next';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = getAllSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: 'Post Not Found' };

  return {
    title: `${post.title} | Car Lifespan Check`,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.date,
      authors: [post.author],
      url: `https://www.carlifespancheck.com/blog/${slug}`,
      images: [
        {
          url: '/og-image.png',
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: ['/og-image.png'],
    },
    alternates: {
      canonical: `/blog/${slug}`,
    },
  };
}

function estimateReadTime(html: string): number {
  const text = html.replace(/<[^>]*>/g, '');
  const words = text.split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 230));
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const readTime = estimateReadTime(post.content);
  const vehicle = resolveVehicleFromText(`${post.title} ${slug}`);
  const modelEntry = vehicle ? getModelEntry(toSlug(vehicle.make), toSlug(vehicle.model)) : null;
  const [articleFirstHalf, articleSecondHalf] = splitArticleHtml(post.content);
  const allPosts = getAllPosts().filter((p) => p.slug !== slug);
  const relatedPosts = allPosts
    .filter((p) => p.tags.some((t) => post.tags.includes(t)))
    .slice(0, 3);
  const suggestedPosts = relatedPosts.length >= 2 ? relatedPosts : allPosts.slice(0, 3);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    image: 'https://www.carlifespancheck.com/og-image.png',
    datePublished: post.date,
    author: {
      '@type': 'Organization',
      name: post.author,
      url: 'https://www.carlifespancheck.com',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Car Lifespan Check',
      url: 'https://www.carlifespancheck.com',
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://www.carlifespancheck.com/blog/${slug}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
        {/* Breadcrumb */}
        <div className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="max-w-3xl mx-auto px-4 py-3">
            <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Link href="/" className="hover:text-foreground transition-colors">
                Home
              </Link>
              <ChevronRight className="size-3.5" />
              <Link href="/blog" className="hover:text-foreground transition-colors">
                Blog
              </Link>
              <ChevronRight className="size-3.5" />
              <span className="text-foreground truncate max-w-[200px]">{post.title}</span>
            </nav>
          </div>
        </div>

        <BlogBuyerPassTopBanner vehicle={vehicle} slug={slug} />

        <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
          <header className="mb-10">
            <div className="flex flex-wrap gap-2 mb-4">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs font-medium px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                >
                  {tag}
                </span>
              ))}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.5rem] font-bold tracking-tight leading-tight mb-4">
              {post.title}
            </h1>

            <p className="text-lg text-muted-foreground mb-5 leading-relaxed">
              {post.description}
            </p>

            <div className="flex items-center gap-4 text-sm text-muted-foreground pb-6 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-1.5">
                <Calendar className="size-4" />
                <time>
                  {new Date(post.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </time>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="size-4" />
                <span>{readTime} min read</span>
              </div>
              <span className="hidden sm:inline">·</span>
              <span className="hidden sm:inline">{post.author}</span>
            </div>
          </header>

          {modelEntry && (
            <p className="mb-8 text-sm">
              <Link
                href={modelPagePath(modelEntry.make, modelEntry.model)}
                className="font-medium text-blue-700 hover:underline dark:text-blue-400"
              >
                {modelEntry.make} {modelEntry.model} at a glance: lifespan, years to avoid and common problems →
              </Link>
            </p>
          )}

          <article
            className="blog-article max-w-none"
            dangerouslySetInnerHTML={{ __html: articleFirstHalf }}
          />

          {articleSecondHalf && (
            <>
              <BlogInlineCheckCta vehicle={vehicle} slug={slug} />
              <article
                className="blog-article max-w-none"
                dangerouslySetInnerHTML={{ __html: articleSecondHalf }}
              />
            </>
          )}

          <BlogBuyerPassBottomCard vehicle={vehicle} slug={slug} />

          {/* Related Posts */}
          {suggestedPosts.length > 0 && (
            <div className="mt-14">
              <h2 className="text-xl font-bold mb-6">Keep Reading</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {suggestedPosts.map((p) => (
                  <Link key={p.slug} href={`/blog/${p.slug}`} className="group">
                    <article className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 h-full transition-all hover:shadow-md hover:border-zinc-300 dark:hover:border-zinc-700">
                      <h3 className="font-semibold text-sm leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 mb-2">
                        {p.title}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {p.description}
                      </p>
                    </article>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 text-center">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="size-4" />
              All Articles
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
