/**
 * /llms.txt: a plain-text summary of the clinic for AI assistants.
 *
 * Follows the llms.txt convention (https://llmstxt.org): a title, a one-line
 * summary, key facts, then links to the pages worth reading. It is generated
 * from the same data as the site, so it cannot drift from the pages.
 */
import type { APIRoute } from "astro";
import site from "../data/site.json";
import { absoluteUrl } from "../data/schema";
import { localizePath, useTranslations } from "../i18n/utils";
import { getServiceDetails } from "../i18n/services";
import { localeNames, locales } from "../i18n/config";

export const GET: APIRoute = () => {
  const en = useTranslations("en");
  const hours = site.openingHours
    .map((entry) => `${entry.days[0]}–${entry.days.at(-1)} ${entry.opens}–${entry.closes}`)
    .join("; ");

  const services = getServiceDetails("en")
    .map((detail) => `- [${detail.title}](${absoluteUrl(localizePath(`/services/${detail.slug}`, "en"))}): ${detail.lead}`)
    .join("\n");

  const doctors = en.about.team
    .filter((member) => /doctor|dentist/i.test(member.role))
    .map((member) => `- ${member.name}: ${member.role}`)
    .join("\n");

  const languages = locales.map((locale) => localeNames[locale]).join(", ");

  const page = (path: string, label: string, note: string) =>
    `- [${label}](${absoluteUrl(localizePath(path, "en"))}): ${note}`;

  const body = `# ${site.brandName}

> Dental clinic in Trogir, Croatia (Dalmatia), about 10 minutes from Split Airport and 30 minutes from Split. Implantology, orthodontics, endodontics, prosthetics, aesthetic dentistry, oral surgery, periodontology, X-ray diagnostics and children's dentistry. The first examination is free.

## Key facts

- Address: ${site.contact.addressLine1}, ${site.contact.addressLine2}, Croatia (${site.region})
- Phone: ${site.contact.phone}
- Email: ${site.contact.email}
- Opening hours: ${hours}
- Website languages: ${languages}
- Serves: ${site.areaServed.join(", ")} and the wider Split-Dalmatia region; also dental tourists visiting Dalmatia
- Location: a short distance from Trogir old town (UNESCO World Heritage site)
- Free first examination
- Dental tourism: treatment planned around the length of a patient's stay; prices up to 5 times lower than standard European prices (clinic's own statement)
- Map: ${site.mapUrl}

## Doctors

${doctors}

## Treatments

${services}

## Pages

${page("/", "Home", en.home.meta.description)}
${page("/about", "About us and team", en.about.meta.description)}
${page("/services", "All services", en.services.meta.description)}
${page("/dental-tourism", "Dental tourism", en.tourism.meta.description)}
${page("/info", "FAQ", en.info.meta.description)}
${page("/contact", "Contact and booking", en.contact.meta.description)}

## Optional

- Croatian version (default): ${absoluteUrl("/")}
- German version: ${absoluteUrl("/de")}
- Italian version: ${absoluteUrl("/it")}
- Facebook: ${site.social.facebook}
- Instagram: ${site.social.instagram}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
