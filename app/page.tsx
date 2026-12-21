import Image from "next/image";
import {
  ProductCard,
  SiteFooter,
  SiteHeader,
} from "@/components/site-shell";
import { siteCopy } from "@/lib/i18n";
import { getCurrentLocale } from "@/lib/i18n.server";
import { getProducts, studioEmail } from "@/lib/products";
import {
  brandLogoPath,
  getAbsoluteUrl,
  siteDescription,
  siteName,
} from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: siteName,
  description: siteDescription,
  alternates: {
    canonical: "/",
  },
};

export default async function Home() {
  const locale = await getCurrentLocale();
  const copy = siteCopy[locale];
  const products = getProducts(locale);
  const organizationStructuredData = {
    "@type": "Organization",
    name: siteName,
    url: getAbsoluteUrl("/"),
    logo: getAbsoluteUrl(brandLogoPath),
    image: getAbsoluteUrl(brandLogoPath),
  };
  const websiteStructuredData = {
    "@type": "WebSite",
    name: siteName,
    url: getAbsoluteUrl("/"),
    description: siteDescription,
  };
  const itemListStructuredData = {
    "@type": "ItemList",
    name: "Cogi Code Studio Products",
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: getAbsoluteUrl(`/products/${product.slug}`),
      name: product.name,
    })),
  };

  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              organizationStructuredData,
              websiteStructuredData,
              itemListStructuredData,
            ],
          }).replace(/</g, "\\u003c"),
        }}
        type="application/ld+json"
      />
      <SiteHeader
        languageLabel={copy.header.languageLabel}
        locale={locale}
      />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 sm:px-10">
        <section className="studio-intro">
          <h1 className="studio-title">
            {copy.hero.title}{" "}
            <span>
              {copy.hero.accent}
              <svg aria-hidden="true" viewBox="0 0 440 25" preserveAspectRatio="none">
                <path d="M3 19Q157 -9 433 9Q444 11 433 14Q193 8 10 25Q0 25 3 19Z" />
              </svg>
            </span>
          </h1>
          <p className="mt-8 text-base leading-relaxed text-text-secondary sm:text-lg">
            {copy.hero.description}
          </p>
          <div aria-hidden="true" className="mascot">
            <Image
              src="/brand/cogi-peeking.webp"
              width={1402}
              height={1122}
              alt=""
              unoptimized
              preload
            />
            <svg viewBox="0 0 62 64" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round">
              <path d="M6 27 15 5M25 39 49 21M34 57 57 55" />
            </svg>
          </div>
        </section>
        <section id="products" className="scroll-mt-8" aria-label={copy.header.nav.products}>
          {products.map((product) => (
            <ProductCard
              key={product.slug}
              product={product}
              previewLabel={copy.preview.screens[0]}
              viewDetailLabel={copy.buttons.viewDetail}
            />
          ))}
        </section>
        <section id="contact" className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border-muted py-12 sm:py-16">
          <h2 className="text-lg font-semibold">{copy.buttons.contact}</h2>
          <a className="underline-offset-4 hover:underline" href={`mailto:${studioEmail}`}>
            {studioEmail}
          </a>
        </section>
      </main>
      <SiteFooter
        contactLabel={copy.buttons.contact}
        privacyLabel={copy.footer.privacy}
      />
    </>
  );
}
