# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: Israeli Chinese Medicine solo practitioners — acupuncture, cupping, Tui na and herbal medicine — who run their own clinic and do their own admin between treatments. They work in Hebrew first, usually alone, with no front desk. (Confirmed by the owner, 2026-12-01.)

## Product Purpose

A clinic management web app that replaces the practitioner's paper diary, spreadsheets and WhatsApp back-and-forth: appointments, patient records, treatment notes, reminders and receipts in one place. Success is a practitioner who signs up, moves their calendar in, and stops chasing patients by hand.

## Positioning

Undecided in detail. Confirmed direction: built for the solo Chinese Medicine practitioner in Israel, Hebrew-first with full right-to-left support, rather than a generic or translated clinic tool.

## Operating Context

- Treatment sessions back to back; admin happens in the gaps and at the end of the day.
- Patients are reached over WhatsApp.
- Clinical notes follow the SOAP structure in the product today.
- Treatment types are configurable (name, duration, colour) and drive the calendar.

## Capabilities and Constraints

Built: appointment calendar (drag and drop, recurring series, double-booking prevention), patient directory and profiles, SOAP notes, file attachments, configurable treatment types, dashboard with action items, follow-ups and birthdays, Hebrew and English with RTL, Google sign-in.

Approved by the owner to promise on the homepage, although not all shipped yet:

- WhatsApp appointment reminders (code is in stashes, not merged).
- Invoicing / receipts (no implementation found in the API yet).
- AI assistant: read-only chat over the practitioner's own patient notes (implemented, behind a feature flag).

Technical: Next.js App Router; marketing pages are Server Components; Tailwind is the styling system; one React component per file; no inline styles.

Open: pricing, trial terms, and a final product name are undecided.

## Brand Commitments

- "ClinicManager" is a working title, not the final name. Use a placeholder wordmark that is easy to swap.
- The owner is moving away from the previous "Heartwood" theme and considers the current homepage generic.
- Standing preference (owner, 2026-12-01): the conventional, professional SaaS homepage, executed at the craft level of Cliniko and Semble. No themed or concept-led directions. A first round of concept mockups (needle packs, meridian chart, record sleeve, toy instructions) was rejected as gimmicky, unpolished and unlike the references.
- Reference bar: Semble (quiet medium-weight type, warm grey ground, small realistic product UI shown in pieces, soft shadows, one green accent) and Cliniko (pastel angled colour bands, plum headings, crimson call to action, plain-spoken copy, illustration).

## Evidence on Hand

- The real product UI (calendar, patient profile, notes, dashboard) can be shown.
- No real customers, ratings, testimonials, logos or usage numbers exist. Do not show any. The "4.9 from 312 clinics" and city claims on the current homepage are invented and must go.
- No pricing to show.

## Product Principles

1. Speak to one practitioner, not to "healthcare organisations".
2. Hebrew first; English is the translation.
3. Show the product doing the job rather than claiming it.
4. Never state proof that does not exist.

## Accessibility & Inclusion

Right-to-left layout is a first-class requirement. No further standard was specified.
