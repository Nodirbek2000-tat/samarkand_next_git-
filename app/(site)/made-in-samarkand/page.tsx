import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowDown, Building2, LayoutGrid, Package, X } from "lucide-react";
import { CatalogSearch, CategoryTile, CompanyCard, ProductCard } from "@/components/site/catalog";
import { CountUp } from "@/components/site/count-up";
import { Reveal } from "@/components/site/reveal";
import { Container, EmptyState, GridSkeleton, Pagination, RichText, SectionTitle } from "@/components/site/ui";
import { Magnetic } from "@/components/magnetic";
import { api } from "@/lib/api/server";
import type { CatalogCategory } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Made in Samarkand — Yangi Samarqand",
  description: "Samarqand viloyatida ishlab chiqarilgan mahsulotlar katalogi: korxonalar, mahsulotlar va ularning kontaktlari.",
};

const PAGE_SIZE = 24;
/** The catalog's official figure, shown in the hero and the stats as the Council publishes it. */
const OFFICIAL_COMPANIES = "406";
type View = "companies" | "products";
type Filters = { view: View; category: string; q: string };

function catalogHref({ view, category, q }: Filters, page = 1) {
  const params = new URLSearchParams({
    ...(view === "products" && { view }),
    ...(category && { category }),
    ...(q && { q }),
    ...(page > 1 && { page: String(page) }),
  });
  const query = params.toString();
  return `/made-in-samarkand${query ? `?${query}` : ""}#natijalar`;
}

export default async function MadeInSamarkandPage({ searchParams }: PageProps<"/made-in-samarkand">) {
  const [categories, project] = await Promise.all([api.catalogCategories(), api.project("made-in-samarkand-catalog")]);
  const list = categories ?? [];
  const products = list.reduce((n, c) => n + c.products_count, 0);
  const stats = [
    { value: OFFICIAL_COMPANIES, label: "korxona" },
    { value: String(products), label: "mahsulot" },
    { value: String(list.length), label: "tarmoq" },
  ];

  return (
    <>
      <section className="relative flex min-h-[88svh] flex-col items-center justify-center overflow-hidden px-5 pb-12 pt-28 text-center">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--color-gold)_22%,transparent),transparent_60%)]" />
        <svg viewBox="0 0 400 400" className="spin-slower pointer-events-none absolute size-[120vmin] opacity-25" fill="none" stroke="var(--color-gold)" strokeWidth="0.5" aria-hidden>
          {Array.from({ length: 24 }).map((_, i) => (
            <rect key={i} x="80" y="80" width="240" height="240" transform={`rotate(${i * 3.75} 200 200)`} />
          ))}
          <circle cx="200" cy="200" r="196" stroke="var(--color-turq)" />
        </svg>
        <Reveal className="relative">
          <p className="font-mono text-[13px] uppercase tracking-[0.22em] text-gold">Kengash loyihasi · Katalog</p>
          <CountUp value={OFFICIAL_COMPANIES} className="text-gradient mt-4 block font-display text-[36vw] font-bold leading-[0.8] tracking-[-0.06em] md:text-[24vw]" />
          <h1 className="mx-auto mt-6 max-w-3xl text-balance font-display text-3xl font-semibold leading-tight md:text-5xl">
            korxona — bitta katalogda. <span className="text-gold">Made in Samarkand</span>
          </h1>
          <Magnetic className="mt-10">
            <a
              href="#katalog"
              data-cursor="hover"
              className="group inline-flex h-16 items-center gap-4 rounded-full bg-gold pl-8 pr-2 text-lg font-semibold text-ink"
            >
              Katalogni ko‘rish
              <span className="grid size-12 place-items-center rounded-full bg-ink text-gold transition-transform duration-500 group-hover:translate-y-0.5">
                <ArrowDown className="size-5" />
              </span>
            </a>
          </Magnetic>
        </Reveal>
      </section>

      <Container className="pb-12">
        <Reveal stagger={0.1} className="grid gap-5 md:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} data-reveal-item className="rounded-[2rem] border border-ivory/10 bg-ink-2 p-8 text-center">
              <CountUp value={s.value} className="font-display text-7xl font-bold text-gold" />
              <p className="mt-3 text-lg text-ivory/85">{s.label}</p>
            </div>
          ))}
        </Reveal>
      </Container>

      <section id="katalog" className="scroll-mt-24 bg-ink-2/40 py-12 md:py-16">
        <Container>
          <SectionTitle
            kicker="Katalog"
            title="Samarqandda"
            highlight="ishlab chiqarilgan"
            text="Tarmoqni tanlang, korxona yoki mahsulotni qidiring — har bir korxonaning sahifasida kontaktlari va mahsulotlari."
          />
          <Suspense fallback={<GridSkeleton count={8} />}>
            <CatalogBrowser searchParams={searchParams} categories={list} />
          </Suspense>
        </Container>
      </section>

      {project?.body && (
        <Container className="py-10 md:py-14">
          <Reveal className="mx-auto max-w-4xl">
            <RichText html={project.body} />
          </Reveal>
        </Container>
      )}
    </>
  );
}

const TABS = [
  { view: "companies", label: "Korxonalar", icon: Building2 },
  { view: "products", label: "Mahsulotlar", icon: Package },
] as const;

async function CatalogBrowser({
  searchParams,
  categories,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  categories: CatalogCategory[];
}) {
  const sp = await searchParams;
  const pick = (key: string) => (typeof sp[key] === "string" ? (sp[key] as string).trim() : "");
  const filters: Filters = {
    view: pick("view") === "products" ? "products" : "companies",
    category: pick("category"),
    q: pick("q").slice(0, 100),
  };
  const page = Math.max(1, Number(sp.page) || 1);
  const active = categories.find((c) => c.slug === filters.category);
  const query = { page, page_size: PAGE_SIZE, category: filters.category, search: filters.q };
  const [companies, products] = await Promise.all([
    filters.view === "companies" ? api.catalogCompanies(query) : null,
    filters.view === "products" ? api.catalogProducts(query) : null,
  ]);
  const data = companies ?? products;
  const count = data?.count ?? 0;

  return (
    <>
      <nav
        aria-label="Tarmoqlar"
        className="-mx-5 mb-8 flex snap-x gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 lg:grid-cols-4 xl:grid-cols-6"
      >
        {categories.map((c) => (
          <div key={c.id} className="w-56 shrink-0 snap-start md:w-auto">
            <CategoryTile
              category={c}
              active={c.slug === filters.category}
              href={catalogHref({ ...filters, category: c.slug === filters.category ? "" : c.slug })}
            />
          </div>
        ))}
      </nav>

      <div id="natijalar" className="mb-8 flex scroll-mt-28 flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((tab) => (
            <Link
              key={tab.view}
              href={catalogHref({ ...filters, view: tab.view })}
              data-cursor="hover"
              aria-current={filters.view === tab.view ? "page" : undefined}
              className={cn(
                "inline-flex h-12 items-center gap-2 rounded-full border px-5 text-base font-semibold transition-colors",
                filters.view === tab.view ? "border-ivory bg-ivory text-ink" : "border-ivory/15 hover:border-gold hover:text-gold",
              )}
            >
              <tab.icon className="size-4" /> {tab.label}
            </Link>
          ))}
          {active && (
            <Link
              href={catalogHref({ ...filters, category: "" })}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-gold/15 px-4 text-sm font-semibold text-gold hover:bg-gold/25"
            >
              <LayoutGrid className="size-4" /> <span className="max-w-56 truncate">{active.title}</span> <X className="size-4" />
            </Link>
          )}
        </div>
        <CatalogSearch q={filters.q} category={filters.category} view={filters.view} />
      </div>

      {(filters.q || active) && (
        <p className="mb-6 text-base text-ivory/70">
          {filters.q && <>«{filters.q}» bo‘yicha: </>}
          <span className="font-semibold text-ivory">{count}</span> {filters.view === "products" ? "ta mahsulot" : "ta korxona"}
        </p>
      )}

      {count === 0 && <EmptyState title="Hech narsa topilmadi" text="Boshqa so‘z bilan qidirib ko‘ring yoki tarmoq filtrini olib tashlang." />}
      {companies && count > 0 && (
        <Reveal stagger={0.04} className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {companies.results.map((c) => (
            <div key={c.id} data-reveal-item>
              <CompanyCard company={c} />
            </div>
          ))}
        </Reveal>
      )}
      {products && count > 0 && (
        <Reveal stagger={0.03} className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5 xl:grid-cols-4">
          {products.results.map((p) => (
            <div key={p.id} data-reveal-item>
              <ProductCard product={p} />
            </div>
          ))}
        </Reveal>
      )}
      <Pagination page={data?.page ?? 1} pages={data?.pages ?? 1} href={(p) => catalogHref(filters, p)} />
    </>
  );
}
