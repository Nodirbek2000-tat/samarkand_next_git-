import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Building2, MapPin, Package, Search } from "lucide-react";
import type { CatalogCategory, CatalogCompany, CatalogProduct } from "@/lib/api/types";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Cover } from "./cover";

const card =
  "group relative flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-ivory/10 bg-ink-2 transition-[transform,box-shadow,border-color] duration-700 ease-expo hover:-translate-y-1.5 hover:border-gold/50 hover:shadow-[0_30px_80px_-40px_color-mix(in_oklab,var(--color-gold)_55%,transparent)]";

/** A company's logo on a white tile — logos are drawn for light backgrounds, so they keep it in dark mode too. */
export function CompanyLogo({ src, name, className }: { src: string | null; name: string; className?: string }) {
  return (
    <div className={cn("relative grid place-items-center overflow-hidden rounded-2xl bg-white", className)}>
      {src ? (
        <Image src={src} alt={name} fill sizes="160px" className="object-contain p-3" />
      ) : (
        <span className="font-display text-2xl font-bold text-[#0b1424]/70">{initials(name.replace(/["«»]/g, ""))}</span>
      )}
    </div>
  );
}

export function CategoryTile({ category, active, href }: { category: CatalogCategory; active?: boolean; href: string }) {
  return (
    <Link
      href={href}
      data-cursor="hover"
      className={cn(
        "group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-[1.4rem] border p-5 text-white transition-[border-color,transform] duration-700 ease-expo hover:-translate-y-1",
        active ? "border-gold ring-2 ring-gold/60" : "border-ivory/10",
      )}
    >
      <Cover
        src={category.image}
        alt=""
        seed={category.slug}
        sizes="(min-width:1024px) 25vw, 50vw"
        className="absolute inset-0 transition-transform duration-[1.2s] ease-expo group-hover:scale-[1.06]"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
      <span className="relative line-clamp-3 font-display text-[15px] font-semibold leading-snug [overflow-wrap:anywhere] hyphens-auto">{category.title}</span>
      <span className="relative mt-2 text-sm text-white/80">
        {category.companies_count} korxona · {category.products_count} mahsulot
      </span>
    </Link>
  );
}

export function CompanyCard({ company }: { company: CatalogCompany }) {
  return (
    <Link href={`/made-in-samarkand/${company.slug}`} data-cursor="view" data-cursor-label="Ochish" className={cn(card, "p-5 md:p-6")}>
      <div className="flex items-start gap-4">
        <CompanyLogo src={company.logo} name={company.title} className="size-20 shrink-0 border border-ivory/10" />
        <div className="min-w-0">
          <h3 className="font-display text-lg font-semibold leading-snug [overflow-wrap:anywhere]">{company.title}</h3>
          <p className="mt-1.5 line-clamp-2 text-sm text-gold">{company.category.title}</p>
        </div>
      </div>
      {company.address && (
        <p className="mt-5 flex gap-2 text-[15px] leading-relaxed text-ivory/75">
          <MapPin className="mt-0.5 size-4 shrink-0 text-turq" />
          <span className="line-clamp-2">{company.address}</span>
        </p>
      )}
      <span className="mt-auto flex items-center justify-between gap-2 pt-5 text-sm font-semibold">
        <span className="flex items-center gap-1.5 text-ivory/70">
          <Package className="size-4" /> {company.products_count} mahsulot
        </span>
        <ArrowUpRight className="size-5 text-turq transition-transform duration-500 ease-expo group-hover:rotate-45" />
      </span>
    </Link>
  );
}

type ProductLike = Pick<CatalogProduct, "id" | "name" | "description" | "images"> & Partial<Pick<CatalogProduct, "company">>;

export function ProductCard({ product }: { product: ProductLike }) {
  const image = product.images[0]?.image;
  const body = (
    <>
      <div className="relative aspect-square overflow-hidden bg-white">
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(min-width:1280px) 20vw, (min-width:768px) 33vw, 50vw"
            className="object-contain p-2 transition-transform duration-[1.2s] ease-expo group-hover:scale-[1.05]"
          />
        ) : (
          <Cover alt={product.name} seed={product.name} className="absolute inset-0" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-4 md:p-5">
        <h3 className="line-clamp-2 font-semibold leading-snug">{product.name}</h3>
        {product.description && <p className="mt-2 line-clamp-3 text-sm text-ivory/70">{product.description}</p>}
        {product.company && (
          <p className="mt-auto flex items-center gap-1.5 pt-3 text-sm font-semibold text-turq">
            <Building2 className="size-4 shrink-0" />
            <span className="line-clamp-1">{product.company.title}</span>
          </p>
        )}
      </div>
    </>
  );
  return product.company ? (
    <Link href={`/made-in-samarkand/${product.company.slug}`} data-cursor="view" data-cursor-label="Korxona" className={card}>
      {body}
    </Link>
  ) : (
    <div className={card}>{body}</div>
  );
}

/** Plain GET form: works without JavaScript and keeps the chosen category and view. */
export function CatalogSearch({ q, category, view }: { q: string; category: string; view: string }) {
  return (
    <form action="/made-in-samarkand#natijalar" className="relative w-full md:max-w-md" role="search">
      {category && <input type="hidden" name="category" value={category} />}
      {view === "products" && <input type="hidden" name="view" value="products" />}
      <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-ivory/50" />
      <input
        type="search"
        name="q"
        defaultValue={q}
        placeholder={view === "products" ? "Mahsulot yoki korxona nomi…" : "Korxona, mahsulot yoki manzil…"}
        aria-label="Katalogdan qidirish"
        className="h-14 w-full rounded-full border border-ivory/15 bg-ink-2 pl-13 pr-5 text-base outline-none transition-colors placeholder:text-ivory/45 focus:border-gold"
      />
    </form>
  );
}
