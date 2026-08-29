# OriginReady Africa

OriginReady Africa is a mobile-first rules-of-origin readiness workspace for
African micro, small and medium-sized enterprises preparing to trade under the
African Continental Free Trade Area (AfCFTA).

The pilot helps an exporter structure product and trade-route information,
review a candidate HS classification, map African and non-African inputs,
identify missing evidence and generate a printable readiness summary before
seeking an official determination.

> **Important:** OriginReady Africa is a readiness-support tool. It does not
> determine legal eligibility, replace professional customs advice or issue an
> AfCFTA Certificate of Origin.

## Why it matters

Many African MSMEs reach the export process without a clear product
classification, bill of materials, supplier-origin evidence or understanding
of the applicable product-specific rule. OriginReady Africa turns that unclear
starting point into a structured, actionable readiness file.

## Current pilot capabilities

- Select an exporting country and destination market.
- Capture the product description and production process.
- Review curated pilot HS-code candidates for selected product categories.
- Select a working origin criterion and regional-value threshold.
- Map inputs by origin and calculate an indicative African-material share.
- Complete an evidence-readiness checklist.
- Generate a readiness score, gap list and priority actions.
- Print or save the resulting assessment as a PDF from the browser.
- Load a sample cocoa-export case for demonstrations.

All assessment data currently stays inside the active browser session. The
pilot does not upload or store documents.

## Product status

**Stage:** Operational MVP / field-validation pilot

The present version demonstrates the end-to-end readiness workflow. The next
validation milestone is to test the experience with at least 10 African MSMEs
and review representative assessments with qualified trade or customs
professionals. See [Pilot validation plan](docs/PILOT_VALIDATION.md).

## Technology

- React 19 and TypeScript
- Next.js-compatible App Router
- Vinext and Vite for the existing Cloudflare-compatible build
- Tailwind CSS and accessible UI primitives
- Lucide icons

No database, external API or secret environment variable is required for the
current MVP.

## Local development

### Requirements

- Node.js 22.13 or newer
- npm

```bash
npm ci
npm run dev
```

## Production builds

The repository supports two build paths:

```bash
# Existing Vinext/Cloudflare-compatible deployment
npm run build

# Native Next.js build for Vercel
npm run build:vercel
```

## Deploying to Vercel

1. Fork or import this repository into Vercel.
2. Keep the detected framework as **Next.js**.
3. Vercel will use the repository's `vercel.json` and run
   `npm run build:vercel`.
4. No environment variables are required for the current pilot.
5. Deploy and use the generated public URL for demonstrations and testing.

Every push to the connected production branch can trigger a fresh deployment.

## Responsible use

- Do not enter confidential supplier data during the open pilot.
- Confirm HS classifications and product-specific rules with an authorized
  institution or qualified professional.
- Treat readiness scores and regional-input calculations as indicative.
- Do not present a generated report as an official origin decision.

## Roadmap

1. Pilot with exporters in multiple sectors and trade corridors.
2. Add a validated rules and tariff data layer.
3. Introduce explainable, expert-reviewed classification assistance.
4. Add secure exporter workspaces and document management.
5. Support multilingual and low-bandwidth access across African markets.
6. Build integrations with authorized trade-facilitation platforms where
   permitted.

## Project lead

**Ayoola Timilehin Israel**

Mechatronics engineering student, technology builder and youth innovation
leader based in Nigeria.

## License

No open-source license has been granted at this stage. All rights are reserved
by the project owner.
