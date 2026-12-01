import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ChevronRight } from 'lucide-react';
import type { Metadata } from 'next';
import { SiteFooter } from '@/components/marketing/site-footer';
import { getAllPosts } from '@/lib/blog';
import { resolveVehicleFromText } from '@/lib/blog-vehicle';
import {
  AVG_MILES_PER_YEAR,
  averageOf,
  getAllModelEntries,
  getMakeEntries,
  getModelEntry,
  isIndexableModel,
  lifespanYears,
  modelPagePath,
  scoreLabel,
  toSlug,
  withArticle,
} from '@/lib/model-pages';

const BASE_URL = 'https://www.carlifespancheck.com';

interface Props {
  params: Promise<{ make: string; model: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllModelEntries().map((v) => ({ make: toSlug(v.make), model: toSlug(v.model) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { make, model } = await params;
  const entry = getModelEntry(make, model);
  if (!entry) return { title: 'Not Found' };

  const name = `${entry.make} ${entry.model}`;
  const miles = entry.expectedLifespanMiles.toLocaleString('en-US');
  const title = entry.knownIssues?.length
    ? `${name} Reliability: Lifespan, Years to Avoid & Common Problems`
    : `${name} Reliability: Lifespan and Years to Avoid`;
  const lifespan = `${withArticle(name)} typically lasts about ${miles} miles (${lifespanYears(entry.expectedLifespanMiles)} years)`;
  const description = entry.knownIssues?.length
    ? `${lifespan[0].toUpperCase()}${lifespan.slice(1)}. See its reliability score, model years to avoid, common problems and repair costs, then check your exact year free.`
    : `${lifespan[0].toUpperCase()}${lifespan.slice(1)}. See its reliability score and model years to avoid, then check your exact year free.`;
  const path = modelPagePath(entry.make, entry.model);

  return {
    title: `${title} | Car Lifespan Check`,
    description,
    alternates: { canonical: path },
    robots: isIndexableModel(entry) ? undefined : { index: false, follow: true },
    openGraph: {
      title,
      description,
      type: 'article',
      url: `${BASE_URL}${path}`,
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: `${name} reliability` }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
  };
}

function formatYears(years: number[]): string {
  return [...years].sort((a, b) => a - b).join(', ');
}

function formatMoney(n: number): string {
  return `$${n.toLocaleString('en-US')}`;
}

export default async function ModelReliabilityPage({ params }: Props) {
  const { make, model } = await params;
  const entry = getModelEntry(make, model);
  if (!entry) notFound();

  const name = `${entry.make} ${entry.model}`;
  const miles = entry.expectedLifespanMiles;
  const years = lifespanYears(miles);
  const allEntries = getAllModelEntries();
  const makeEntries = getMakeEntries(entry.make);
  const overallAvgScore = averageOf(allEntries, (v) => v.baseScore);
  const makeAvgMiles = averageOf(makeEntries, (v) => v.expectedLifespanMiles);
  const issues = entry.knownIssues ?? [];
  const avoid = entry.yearsToAvoid;

  const scoreVsAll =
    entry.baseScore >= overallAvgScore + 0.5
      ? 'above the average across all the models we track'
      : entry.baseScore <= overallAvgScore - 0.5
        ? 'below the average across all the models we track'
        : 'about average across all the models we track';

  const siblings = makeEntries
    .filter((v) => v.model !== entry.model)
    .sort((a, b) => b.baseScore - a.baseScore || b.expectedLifespanMiles - a.expectedLifespanMiles)
    .slice(0, 8);

  const relatedPosts = getAllPosts()
    .filter((p) => {
      const v = resolveVehicleFromText(`${p.title} ${p.slug}`);
      return v?.make === entry.make && v?.model === entry.model;
    })
    .slice(0, 4);

  const checkerHref = `/?${new URLSearchParams({
    make: entry.make,
    model: entry.model,
    utm_source: 'model_page',
    utm_medium: 'cta',
    utm_content: `${toSlug(entry.make)}-${toSlug(entry.model)}`,
  }).toString()}`;

  const faqs = [
    {
      q: `How many miles will ${withArticle(name)} last?`,
      a: `A well-maintained ${name} typically lasts about ${miles.toLocaleString('en-US')} miles. Many go further with regular oil changes, fluid services and fixing small problems early.`,
    },
    {
      q: `How many years does ${withArticle(name)} last?`,
      a: `At an average of ${AVG_MILES_PER_YEAR.toLocaleString('en-US')} miles a year, ${withArticle(name)} lasts roughly ${years} years. Drive less and it lasts more years; drive more and it lasts fewer.`,
    },
    {
      q: `What ${name} years should I avoid?`,
      a: avoid.length
        ? `The ${name} model years with the most reported problems are ${formatYears(avoid)}. Check the exact year before you buy.`
        : `We have not flagged any ${name} model years to avoid, but condition and maintenance history still matter more than the badge.`,
    },
    {
      q: `Is the ${name} reliable?`,
      a: `The ${name} scores ${entry.baseScore.toFixed(1)} out of 10 (${scoreLabel(entry.baseScore).toLowerCase()}), which is ${scoreVsAll}.`,
    },
  ];

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
        { '@type': 'ListItem', position: 2, name: 'Car Reliability', item: `${BASE_URL}/reliability` },
        { '@type': 'ListItem', position: 3, name, item: `${BASE_URL}${modelPagePath(entry.make, entry.model)}` },
      ],
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
        <div className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="max-w-3xl mx-auto px-4 py-3">
            <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
              <ChevronRight className="size-3.5" />
              <Link href="/reliability" className="hover:text-foreground transition-colors">Car Reliability</Link>
              <ChevronRight className="size-3.5" />
              <span className="text-foreground truncate max-w-[200px]">{name}</span>
            </nav>
          </div>
        </div>

        <main className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight mb-4">
            {name} Reliability and Lifespan
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            {withArticle(name)[0].toUpperCase() + withArticle(name).slice(1)} typically lasts about <strong>{miles.toLocaleString('en-US')} miles</strong>, or roughly{' '}
            <strong>{years} years</strong> at {AVG_MILES_PER_YEAR.toLocaleString('en-US')} miles a year. Its reliability
            score is {entry.baseScore.toFixed(1)}/10, {scoreVsAll}.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border bg-white p-4 dark:bg-zinc-900">
              <div className="text-xs text-muted-foreground">Expected lifespan</div>
              <div className="mt-1 text-2xl font-bold">{miles.toLocaleString('en-US')} mi</div>
            </div>
            <div className="rounded-xl border bg-white p-4 dark:bg-zinc-900">
              <div className="text-xs text-muted-foreground">About</div>
              <div className="mt-1 text-2xl font-bold">{years} years</div>
            </div>
            <div className="rounded-xl border bg-white p-4 dark:bg-zinc-900">
              <div className="text-xs text-muted-foreground">Reliability score</div>
              <div className="mt-1 text-2xl font-bold">
                {entry.baseScore.toFixed(1)}/10{' '}
                <span className="text-sm font-medium text-muted-foreground">{scoreLabel(entry.baseScore)}</span>
              </div>
            </div>
          </div>

          <section className="mt-10">
            <h2 className="text-2xl font-bold tracking-tight mb-3">{name} years to avoid</h2>
            {avoid.length ? (
              <p className="text-muted-foreground leading-relaxed">
                These model years have the most reported problems: <strong className="text-foreground">{formatYears(avoid)}</strong>.
                If you are shopping one of these years, check the exact car and its repair records before you buy.
              </p>
            ) : (
              <p className="text-muted-foreground leading-relaxed">
                We have not flagged any {name} model years to avoid. Condition and maintenance history still matter most.
              </p>
            )}
          </section>

          {issues.length > 0 && (
            <section className="mt-10">
              <h2 className="text-2xl font-bold tracking-tight mb-3">Common {name} problems</h2>
              <div className="overflow-x-auto rounded-xl border bg-white dark:bg-zinc-900">
                <table className="w-full text-sm">
                  <thead className="bg-zinc-100 dark:bg-zinc-800/80 text-left">
                    <tr>
                      <th className="p-3 font-semibold">Problem</th>
                      <th className="p-3 font-semibold">Years</th>
                      <th className="p-3 font-semibold">Usually shows up</th>
                      <th className="p-3 font-semibold">Repair cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {issues.map((issue) => (
                      <tr key={issue.description} className="border-t align-top">
                        <td className="p-3">{issue.description}</td>
                        <td className="p-3 whitespace-nowrap">
                          {issue.affectedYears?.length ? formatYears(issue.affectedYears) : 'Various'}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {issue.mileageRange.start.toLocaleString('en-US')} to {issue.mileageRange.end.toLocaleString('en-US')} mi
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {formatMoney(issue.repairCost.low)} to {formatMoney(issue.repairCost.high)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <aside className="my-10 rounded-2xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white p-6 shadow-sm dark:border-blue-900 dark:from-blue-950/40 dark:to-zinc-900">
            <p className="text-lg font-bold tracking-tight sm:text-xl">How long will YOUR {name} last?</p>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Reliability swings a lot by model year. Pick your year and get a free lifespan and reliability check in about 10 seconds.
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Link
                href={checkerHref}
                className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
              >
                Check my {entry.model}, free
                <ArrowRight className="ml-1.5 size-4" />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center justify-center rounded-lg border px-6 py-2.5 text-sm font-semibold transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800"
              >
                Buying one? See Buyer Pass
              </Link>
            </div>
          </aside>

          {siblings.length > 0 && (
            <section className="mt-10">
              <h2 className="text-2xl font-bold tracking-tight mb-3">How it compares to other {entry.make} models</h2>
              <p className="text-sm text-muted-foreground mb-3">
                The average {entry.make} we track lasts about {Math.round(makeAvgMiles).toLocaleString('en-US')} miles.
              </p>
              <div className="overflow-x-auto rounded-xl border bg-white dark:bg-zinc-900">
                <table className="w-full text-sm">
                  <thead className="bg-zinc-100 dark:bg-zinc-800/80 text-left">
                    <tr>
                      <th className="p-3 font-semibold">Model</th>
                      <th className="p-3 font-semibold">Lifespan</th>
                      <th className="p-3 font-semibold">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {siblings.map((v) => (
                      <tr key={v.model} className="border-t">
                        <td className="p-3">
                          <Link href={modelPagePath(v.make, v.model)} className="text-blue-700 hover:underline dark:text-blue-400">
                            {v.make} {v.model}
                          </Link>
                        </td>
                        <td className="p-3">{v.expectedLifespanMiles.toLocaleString('en-US')} mi</td>
                        <td className="p-3">{v.baseScore.toFixed(1)}/10</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <section className="mt-10">
            <h2 className="text-2xl font-bold tracking-tight mb-4">{name} FAQ</h2>
            <div className="space-y-5">
              {faqs.map((f) => (
                <div key={f.q}>
                  <h3 className="font-semibold">{f.q}</h3>
                  <p className="mt-1 text-muted-foreground leading-relaxed">{f.a}</p>
                </div>
              ))}
            </div>
          </section>

          {relatedPosts.length > 0 && (
            <section className="mt-10">
              <h2 className="text-xl font-bold mb-4">More on the {name}</h2>
              <ul className="space-y-2">
                {relatedPosts.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/blog/${p.slug}`} className="text-blue-700 hover:underline dark:text-blue-400">
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p className="mt-10 text-xs text-muted-foreground">
            Lifespan figures are calibrated to real-world vehicle survival data. Scores, years to avoid and problems draw on
            NHTSA complaint and recall records. Individual cars vary with maintenance, climate and how they are driven.
          </p>
        </main>
      </div>
      <SiteFooter />
    </>
  );
}
