import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Camera, Globe, Mail, MapPin, MessageCircle, Phone, PlayCircle, Send, ThumbsUp, UserRound } from "lucide-react";
import { CompanyLogo, ProductCard } from "@/components/site/catalog";
import { PhotoGrid } from "@/components/site/lightbox";
import { ProfileSkeleton } from "@/components/site/person-profile";
import { Reveal } from "@/components/site/reveal";
import { Container, SectionTitle } from "@/components/site/ui";
import { api } from "@/lib/api/server";
import type { CatalogCompanyDetail } from "@/lib/api/types";

export async function generateMetadata({ params }: PageProps<"/made-in-samarkand/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = await api.catalogCompany(slug);
  return c
    ? { title: `${c.title} — Made in Samarkand`, description: c.description.slice(0, 200) || c.category.title }
    : { title: "Korxona — Made in Samarkand" };
}

export default function CatalogCompanyPage({ params }: PageProps<"/made-in-samarkand/[slug]">) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <Company params={params} />
    </Suspense>
  );
}

/** Only http(s) links reach an href — the data came from another site's database. */
function safeUrl(url: string) {
  return /^https?:\/\//i.test(url) ? url : "";
}

function contacts(c: CatalogCompanyDetail) {
  const digits = c.whatsapp.replace(/\D/g, "");
  return [
    c.phone && { href: `tel:${c.phone.replace(/[^\d+]/g, "")}`, label: c.phone, icon: Phone },
    c.email && { href: `mailto:${c.email}`, label: c.email, icon: Mail },
    safeUrl(c.website) && { href: c.website, label: "Veb-sayt", icon: Globe, external: true },
    safeUrl(c.telegram) && { href: c.telegram, label: "Telegram", icon: Send, external: true },
    safeUrl(c.instagram) && { href: c.instagram, label: "Instagram", icon: Camera, external: true },
    safeUrl(c.facebook) && { href: c.facebook, label: "Facebook", icon: ThumbsUp, external: true },
    safeUrl(c.youtube) && { href: c.youtube, label: "YouTube", icon: PlayCircle, external: true },
    digits.length >= 9 && { href: `https://wa.me/${digits}`, label: "WhatsApp", icon: MessageCircle, external: true },
  ].filter(Boolean) as { href: string; label: string; icon: typeof Phone; external?: boolean }[];
}

async function Company({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await api.catalogCompany(slug);
  if (!c) notFound();
  const links = contacts(c);

  return (
    <>
      <Container className="pb-10 pt-28 md:pt-32">
        <Link href="/made-in-samarkand#katalog" data-cursor="hover" className="mb-10 inline-flex items-center gap-2 text-base font-semibold text-turq">
          <ArrowLeft className="size-5" /> Katalogga qaytish
        </Link>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-4">
            <CompanyLogo
              src={c.logo}
              name={c.title}
              className="aspect-square w-full max-w-sm border border-ivory/10 shadow-[0_30px_80px_-50px_rgba(0,0,0,0.6)]"
            />
          </Reveal>
          <Reveal className="lg:col-span-8" delay={0.1}>
            <Link
              href={`/made-in-samarkand?category=${c.category.slug}#natijalar`}
              className="inline-flex rounded-full bg-gold/15 px-4 py-1.5 text-sm font-semibold text-gold hover:bg-gold/25"
            >
              {c.category.title}
            </Link>
            <h1 className="mt-5 font-display text-[clamp(1.6rem,3.4vw,3.1rem)] font-bold leading-[1.02] tracking-[-0.03em] [overflow-wrap:anywhere]">
              {c.title}
            </h1>
            <dl className="mt-8 divide-y divide-ivory/10 border-y border-ivory/10">
              {c.address && (
                <div className="flex gap-3 py-4">
                  <dt className="sr-only">Manzil</dt>
                  <MapPin className="mt-0.5 size-5 shrink-0 text-turq" />
                  <dd className="text-lg">{c.address}</dd>
                </div>
              )}
              {c.sales_manager && (
                <div className="flex gap-3 py-4">
                  <dt className="sr-only">Savdo bo‘limi rahbari</dt>
                  <UserRound className="mt-0.5 size-5 shrink-0 text-turq" />
                  <dd className="text-lg">
                    {c.sales_manager} <span className="text-base text-ivory/60">· savdo bo‘limi</span>
                  </dd>
                </div>
              )}
            </dl>
            {links.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-3">
                {links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    {...(l.external && { target: "_blank", rel: "noopener noreferrer" })}
                    className="glass inline-flex items-center gap-2 rounded-full px-5 py-3 font-semibold hover:text-turq"
                  >
                    <l.icon className="size-5 text-turq" /> {l.label}
                  </a>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </Container>

      {c.description && (
        <Container className="py-8">
          <Reveal className="max-w-4xl">
            <p className="mb-4 font-mono text-[13px] uppercase tracking-[0.18em] text-gold">Korxona haqida</p>
            <div className="whitespace-pre-line text-lg leading-relaxed text-ivory/90">{c.description}</div>
          </Reveal>
        </Container>
      )}

      {c.images.length > 0 && (
        <Container className="py-8">
          <PhotoGrid images={c.images} />
        </Container>
      )}

      {c.products.length > 0 && (
        <section className="bg-ink-2/40 py-12 md:py-16">
          <Container>
            <SectionTitle kicker="Mahsulotlar" title="Korxona" highlight="mahsulotlari" text={`${c.products.length} ta mahsulot`} />
            <Reveal stagger={0.04} className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5 xl:grid-cols-4">
              {c.products.map((p) => (
                <div key={p.id} data-reveal-item>
                  <ProductCard product={p} />
                </div>
              ))}
            </Reveal>
          </Container>
        </section>
      )}
    </>
  );
}
