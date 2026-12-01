import Link from 'next/link';
import type { Metadata } from 'next';
import { SiteFooter } from '@/components/marketing/site-footer';
import { getAllMakes, getMakeEntries, modelPagePath, toSlug } from '@/lib/model-pages';

export const metadata: Metadata = {
  title: 'How Long Does Every Car Last? Reliability by Make and Model | Car Lifespan Check',
  description:
    'Expected lifespan in miles and years, reliability scores, model years to avoid and common problems for 400+ car models from 45 brands.',
  alternates: { canonical: '/reliability' },
};

export default function ReliabilityIndexPage() {
  const makes = getAllMakes();

  return (
    <>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
        <main className="max-w-5xl mx-auto px-4 py-10 sm:py-14">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">How long does every car last?</h1>
          <p className="mt-4 max-w-3xl text-lg text-muted-foreground">
            Pick a model to see its expected lifespan, reliability score, model years to avoid and common problems.
          </p>

          <nav className="mt-6 flex flex-wrap gap-2 text-sm">
            {makes.map((make) => (
              <a
                key={make}
                href={`#${toSlug(make)}`}
                className="rounded-full border bg-white px-3 py-1 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800"
              >
                {make}
              </a>
            ))}
          </nav>

          <div className="mt-10 space-y-10">
            {makes.map((make) => {
              const models = getMakeEntries(make).sort((a, b) => a.model.localeCompare(b.model));
              return (
                <section key={make} id={toSlug(make)}>
                  <h2 className="text-xl font-bold mb-3">{make}</h2>
                  <ul className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-3 text-sm">
                    {models.map((v) => (
                      <li key={v.model}>
                        <Link href={modelPagePath(v.make, v.model)} className="text-blue-700 hover:underline dark:text-blue-400">
                          How long does a {v.make} {v.model} last?
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </main>
      </div>
      <SiteFooter />
    </>
  );
}
