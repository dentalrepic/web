/**
 * schema.org structured data shared across pages.
 *
 * The clinic is described once, in full, by the layout on every page, under a
 * stable `@id`. Other pages (service pages, the team page) describe their own
 * subject and point back to the clinic by that `@id` instead of repeating it,
 * so search engines and AI assistants see one entity, not many.
 */
import site from "./site.json";
import { localeHtmlLang, type Locale } from "../i18n/config";
import type { Translation } from "../i18n/types";

/** Site origin without a trailing slash. */
export const siteOrigin = "https://dentalrepic.com";

export const clinicId = `${siteOrigin}/#clinic`;

/** Stable `@id` for a doctor, shared by the clinic and the team page. */
export function doctorId(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${siteOrigin}/#doctor-${slug}`;
}

/** The doctors as schema.org people, with the role in the page's language. */
function doctorsLd(t: Translation) {
  return site.doctors.map((doctor) => {
    // The team list in each locale carries the translated role; match by surname.
    const surname = doctor.name.split(" ").at(-1) ?? doctor.name;
    const member = t.about.team.find((entry) => entry.name.includes(doctor.name) || entry.name.includes(surname));
    return {
      "@type": "Person",
      "@id": doctorId(doctor.name),
      name: doctor.name,
      ...(doctor.honorificPrefix ? { honorificPrefix: doctor.honorificPrefix } : {}),
      jobTitle: member?.role ?? "Doctor of dental medicine",
      knowsAbout: doctor.specialty,
      worksFor: { "@id": clinicId },
    };
  });
}

/** Full description of the clinic, for the layout's JSON-LD block. */
export function clinicLd(locale: Locale, t: Translation) {
  return {
    "@context": "https://schema.org",
    "@type": ["Dentist", "MedicalClinic"],
    "@id": clinicId,
    name: site.brandName,
    alternateName: ["Dental Centar Repic", "Dentalni centar Repić", "Repić Trogir"],
    description: t.home.meta.description,
    url: `${siteOrigin}/`,
    inLanguage: localeHtmlLang[locale],
    telephone: site.contact.phone,
    email: site.contact.email,
    // Raster logo rather than the SVG favicon: Google's structured data
    // guidelines ask for a raster image here.
    logo: `${siteOrigin}/logo-dcr-512.png`,
    image: [`${siteOrigin}/logo-dcr-512.png`, `${siteOrigin}/og-image.jpg`],
    address: {
      "@type": "PostalAddress",
      streetAddress: site.contact.addressLine1,
      addressLocality: "Trogir",
      addressRegion: site.region,
      postalCode: "21220",
      addressCountry: "HR",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: site.geo.latitude,
      longitude: site.geo.longitude,
    },
    hasMap: site.mapUrl,
    areaServed: [
      ...site.areaServed.map((name) => ({ "@type": "City", name })),
      { "@type": "AdministrativeArea", name: site.region },
      { "@type": "Place", name: "Dalmatia" },
    ],
    // Opening hours are no longer shown on the page, but search engines still
    // want them. They live in site.json with schema.org day names, so they need
    // no translation and no parsing back out of display strings.
    openingHoursSpecification: site.openingHours.map((entry) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: entry.days,
      opens: entry.opens,
      closes: entry.closes,
    })),
    medicalSpecialty: "Dentistry",
    isAcceptingNewPatients: true,
    knowsLanguage: site.languages,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "appointments",
      telephone: site.contact.phone,
      email: site.contact.email,
      availableLanguage: site.languages,
    },
    availableService: t.services.groups.flatMap((group) =>
      group.items.map((name) => ({ "@type": "MedicalProcedure", name })),
    ),
    founder: site.doctors.slice(0, 2).map((doctor) => ({ "@id": doctorId(doctor.name) })),
    employee: doctorsLd(t),
    sameAs: [site.social.facebook, site.social.instagram],
  };
}

/** The team page: the doctors, linked to the clinic. */
export function teamLd(t: Translation) {
  return {
    "@context": "https://schema.org",
    "@graph": doctorsLd(t),
  };
}

/** A service page: the treatment, offered by the clinic, plus breadcrumbs. */
export function serviceLd(options: {
  locale: Locale;
  name: string;
  description: string;
  url: string;
  homeName: string;
  homeUrl: string;
  servicesName: string;
  servicesUrl: string;
}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${options.url}#service`,
        name: options.name,
        serviceType: options.name,
        description: options.description,
        url: options.url,
        inLanguage: localeHtmlLang[options.locale],
        provider: { "@id": clinicId },
        areaServed: [
          ...site.areaServed.map((name) => ({ "@type": "City", name })),
          { "@type": "AdministrativeArea", name: site.region },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: options.homeName, item: options.homeUrl },
          { "@type": "ListItem", position: 2, name: options.servicesName, item: options.servicesUrl },
          { "@type": "ListItem", position: 3, name: options.name, item: options.url },
        ],
      },
    ],
  };
}

/** Absolute, trailing-slashed URL for a root-relative path, as the built site serves it. */
export function absoluteUrl(path: string): string {
  const [pathname, hash] = path.split("#");
  const withSlash = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return `${siteOrigin}${withSlash}${hash ? `#${hash}` : ""}`;
}
