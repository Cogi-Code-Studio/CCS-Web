import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LanguageToggle } from "@/components/language-toggle";
import { siteCopy, type Locale } from "@/lib/i18n";
import { studioEmail, type Product } from "@/lib/products";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description: string;
  titleClassName?: string;
};

type PixelButtonProps = {
  href: string;
  children: ReactNode;
  tone?: "solid" | "ghost";
};

type SiteHeaderProps = {
  locale: Locale;
  languageLabel: string;
};

type ProductCardProps = {
  product: Product;
  viewDetailLabel: string;
  previewLabel: string;
};

export function SiteHeader({ locale, languageLabel }: SiteHeaderProps) {
  const nav = siteCopy[locale].header.nav;
  const productsHref = "/#products" as Route;
  const contactHref = "/#contact" as Route;

  return (
    <header className="mx-auto flex w-full max-w-6xl items-center gap-2 px-5 py-6 sm:gap-8 sm:px-10">
      <Link href="/" className="brand mr-auto flex items-center gap-2 text-base font-black sm:text-xl">
        <Image
          src="/brand/cogi-logo.png"
          alt=""
          width={48}
          height={44}
          preload
          className="w-10 mix-blend-multiply sm:w-12"
        />
        Cogi Code Studio
      </Link>
      <nav className="hidden gap-7 text-sm font-medium underline-offset-4 sm:flex">
        <Link className="hover:underline" href={productsHref}>{nav.products}</Link>
        <Link className="hover:underline" href={contactHref}>{nav.contact}</Link>
      </nav>
      <LanguageToggle label={languageLabel} locale={locale} />
    </header>
  );
}

export function SiteFooter({
  contactLabel = "Contact",
  privacyLabel = "Privacy",
}: {
  contactLabel?: string;
  privacyLabel?: string;
}) {
  const privacyHref = "/privacy" as Route;

  return (
    <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm text-text-muted sm:px-10">
      <p className="font-medium">© {new Date().getFullYear()} Cogi Code Studio.</p>
      <nav className="flex flex-wrap items-center gap-4">
        <Link className="transition hover:text-text-primary" href={privacyHref}>
          {privacyLabel}
        </Link>
        <a className="transition hover:text-text-primary" href={`mailto:${studioEmail}`}>
          {contactLabel}
        </a>
      </nav>
    </footer>
  );
}

export function PixelButton({
  href,
  children,
  tone = "solid",
}: PixelButtonProps) {
  return (
    <a
      className={`pixel-button ${tone === "ghost" ? "pixel-button--ghost" : ""}`}
      href={href}
    >
      {children}
    </a>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  titleClassName,
}: SectionHeadingProps) {
  return (
    <div className="space-y-4">
      <p className="text-xs font-black uppercase tracking-[0.12em] text-accent-primary">
        {eyebrow}
      </p>
      <h2
        className={`max-w-4xl text-3xl font-semibold leading-tight tracking-tight text-text-primary sm:text-4xl ${
          titleClassName ?? ""
        }`}
      >
        {title}
      </h2>
      <p className="max-w-2xl text-base leading-8 text-text-secondary sm:text-lg">
        {description}
      </p>
    </div>
  );
}

export function ProductCard({
  product,
  viewDetailLabel,
  previewLabel,
}: ProductCardProps) {
  const productHref = `/products/${product.slug}` as Route;
  const download = product.heroActions?.[0];

  return (
    <article className="product-panel">
      <div>
        <ProductIcon product={product} />
        <h2 className="rounded-title mt-5 text-3xl sm:text-4xl">
          <Link className="hover:underline underline-offset-4" href={productHref}>
            {product.name}
          </Link>
        </h2>
        <p className="mt-2 text-sm text-text-secondary">{product.platform} · {product.stage}</p>
        <p className="mt-4 max-w-xl text-base leading-7 text-text-secondary">
          {product.cardDescription}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          {download && <PixelButton href={download.href}>{download.label}</PixelButton>}
          <Link className="text-sm font-semibold underline-offset-4 hover:underline" href={productHref}>
            {viewDetailLabel} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
      <Link href={productHref} aria-label={product.name + " · " + viewDetailLabel} className="preview-link">
        <AppScreen screen="dashboard" label={previewLabel} />
      </Link>
    </article>
  );
}

export function ProductIcon({ product }: { product: Product }) {
  if (!product.iconSrc) return null;

  return (
    <Image
      src={product.iconSrc}
      alt=""
      width={88}
      height={88}
      preload
      className="app-icon size-16 sm:size-20"
    />
  );
}

const screens = ["dashboard", "settings-capture", "settings-macro"] as const;

function AppScreen({ screen, label }: { screen: typeof screens[number]; label: string }) {
  return (
    <div className="app-screen">
      <Image
        src={`/products/capture-in-picture/${screen}.webp`}
        alt={label}
        width={2560}
        height={1440}
        unoptimized
      />
    </div>
  );
}

export function ProductGallery({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale].preview;
  return (
    <fieldset className="gallery">
      <legend className="sr-only">{copy.title}</legend>
      {screens.map((screen, index) => (
        <div key={screen} className="gallery-option">
          <label>
            <input
              className="sr-only"
              name="preview"
              type="radio"
              value={screen}
              defaultChecked={index === 0}
            />
            {copy.screens[index]}
          </label>
          <AppScreen screen={screen} label={copy.screens[index]} />
        </div>
      ))}
    </fieldset>
  );
}
