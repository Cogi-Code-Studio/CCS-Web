import type { Metadata } from "next";
import type { Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  PixelButton,
  ProductIcon,
  ProductGallery,
  SectionHeading,
  SiteFooter,
  SiteHeader,
} from "@/components/site-shell";
import { siteCopy } from "@/lib/i18n";
import { getCurrentLocale } from "@/lib/i18n.server";
import {
  getProductBySlug,
  getProducts,
  getProductSlugs,
  studioEmail,
} from "@/lib/products";
import {
  getAbsoluteUrl,
  getProductMetadataImage,
  getProductMetadataImageAlt,
  getProductPath,
  getProductStructuredData,
  siteName,
} from "@/lib/seo";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getProductSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug, "en");

  if (!product) {
    return {};
  }

  return {
    title: product.name,
    description: product.overview,
    alternates: {
      canonical: getProductPath(product.slug),
    },
    keywords: Array.from(
      new Set([
        product.name,
        product.category,
        product.platform,
        ...product.features.map((feature) => feature.title),
      ]),
    ),
    openGraph: {
      title: `${product.name} | Cogi Code Studio`,
      description: product.overview,
      type: "website",
      url: getAbsoluteUrl(getProductPath(product.slug)),
      siteName,
      images: [
        {
          url: getProductMetadataImage(product),
          width: 1024,
          height: 1024,
          alt: getProductMetadataImageAlt(product),
        },
      ],
    },
    twitter: {
      card: product.iconSrc ? "summary" : "summary_large_image",
      title: `${product.name} | Cogi Code Studio`,
      description: product.overview,
      images: [getProductMetadataImage(product)],
    },
    ...(product.iconSrc
      ? {
          icons: {
            icon: [
              {
                url: product.iconSrc,
                type: "image/png",
                sizes: "1024x1024",
              },
            ],
            apple: [
              {
                url: product.iconSrc,
                type: "image/png",
                sizes: "1024x1024",
              },
            ],
          },
        }
      : {}),
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const locale = await getCurrentLocale();
  const copy = siteCopy[locale];
  const product = getProductBySlug(slug, locale);

  if (!product) {
    notFound();
  }

  const otherProducts = getProducts(locale).filter(
    (entry) => entry.slug !== product.slug,
  );
  const structuredData = getProductStructuredData(product);

  return (
    <>
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        type="application/ld+json"
      />
      <SiteHeader
        languageLabel={copy.header.languageLabel}
        locale={locale}
      />
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-14 px-5 py-12 sm:px-10">
        <section className="product-detail">
          <div className="space-y-5">
            <ProductIcon product={product} />
            <h1 className="rounded-title text-4xl sm:text-5xl">
              {product.name}
            </h1>
            <p className="text-lg leading-8 text-text-secondary">{product.overview}</p>
            <p className="text-sm text-text-muted">{product.platform} · {product.stage}</p>
            <div className="flex flex-wrap gap-3">
              {product.heroActions?.length ? (
                product.heroActions.map((action) => (
                  <PixelButton
                    key={action.href}
                    href={action.href}
                    tone={action.tone ?? "solid"}
                  >
                    {action.label}
                  </PixelButton>
                ))
              ) : (
                <>
                  <span className="pixel-button pixel-button--disabled">
                    {product.ctaLabel}
                  </span>
                  <PixelButton href={`mailto:${studioEmail}`} tone="ghost">
                    {copy.buttons.sayHello}
                  </PixelButton>
                </>
              )}
            </div>
          </div>
          <ProductGallery locale={locale} />
        </section>

        <section className="grid gap-10 border-t border-border-muted pt-12 sm:grid-cols-2">
          {product.features.map((feature) => (
            <article key={feature.title}>
              <h2 className="text-xl font-semibold tracking-tight">
                {feature.title}
              </h2>
              <p className="mt-4 text-base leading-8 text-text-secondary">
                {feature.description}
              </p>
            </article>
          ))}
        </section>

        <section className="grid gap-12 border-t border-border-muted pt-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow={copy.detail.statusSection.eyebrow}
              title={copy.detail.statusSection.title}
              description={copy.detail.statusSection.description}
            />
            <ul className="mt-5 list-disc space-y-2 pl-5 text-text-secondary">
              {product.statusNotes.map((note) => <li key={note}>{note}</li>)}
            </ul>
          </div>
          <div>
            <SectionHeading
              eyebrow={copy.detail.contactSection.eyebrow}
              title={product.contactSectionTitle ?? copy.detail.contactSection.title}
              description={product.contactPrompt}
            />
            <div className="mt-6 flex flex-wrap gap-3">
              <PixelButton href={`mailto:${studioEmail}`}>
                {copy.buttons.emailCogi}
              </PixelButton>
              {product.contactActions?.length ? (
                product.contactActions.map((action) => (
                  <PixelButton
                    key={action.href}
                    href={action.href}
                    tone={action.tone ?? "ghost"}
                  >
                    {action.label}
                  </PixelButton>
                ))
              ) : (
                <span className="pixel-button pixel-button--ghost">
                  {copy.buttons.appStoreSoon}
                </span>
              )}
            </div>
          </div>
        </section>

        {otherProducts.length ? (
          <section className="space-y-8">
            <SectionHeading
              eyebrow={copy.detail.relatedSection.eyebrow}
              title={copy.detail.relatedSection.title}
              description={copy.detail.relatedSection.description}
            />
            <div className="grid gap-6 md:grid-cols-2">
              {otherProducts.map((entry) => {
                const detailHref = `/products/${entry.slug}` as Route;

                return (
                  <article key={entry.slug} className="pixel-card p-6">
                    <p className="text-[0.65rem] font-black uppercase tracking-[0.1em] text-accent-primary">
                      {entry.category}
                    </p>
                    <h2 className="mt-4 text-3xl font-black leading-[1] text-text-primary sm:text-4xl">
                      {entry.name}
                    </h2>
                    <p className="mt-4 text-base leading-8 text-text-secondary">
                      {entry.cardDescription}
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link className="pixel-button" href={detailHref}>
                        {copy.buttons.viewDetail}
                      </Link>
                      <span className="pixel-button pixel-button--ghost">
                        {entry.status}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter
        contactLabel={copy.buttons.contact}
        privacyLabel={copy.footer.privacy}
      />
    </>
  );
}
