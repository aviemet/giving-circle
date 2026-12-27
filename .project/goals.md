# Project Goals

Where the app has been and where it is going, grouped by feature. Goals are outcomes a person would notice, not tasks.

- Checked goals have shipped. Unchecked goals have not.
- **Now** marks the current focus: a circle can run itself, without a super admin or a developer.
- **Next** marks what follows: transparent results, so everyone in a circle can see where the money went.
- Unmarked goals come later, in no particular order.
- When a goal ships, check it off, remove its label, and keep it with its feature. If only part of it ships, split it.
- If a shipped goal leaves behind a stable invariant, record that in `architecture.md`.

## Vision

A SaaS product that any giving circle can sign up for and use to run its giving, from choosing organizations to seeing where the money went.

- **Transparent about the circle, private about the person.** Members can see how their circle's funds were distributed. What an individual has, gives, or votes for is visible only to that person and their circle's admins.
- **Not accounting software.** Circles collect money in many ways and keep their own books. Fund amounts here are whatever the circle enters, and the app does not verify them. Do not present them as audited, and do not build bookkeeping or bank reconciliation.
- **Any circle, not one circle.** Do not build in one circle's process, branding, or terms. A circle's data is never visible to another circle.

## Circles, members, and access

- [x] Circles, themes, organizations, and memberships
- [x] Accounts with sign in, registration, and email confirmation
- [x] A member's funds and activity are only sent to that member and their circle's admins
- [x] Circle admins can open and manage their own circle's members, organizations, themes, presentations, slides, templates, interactions, messages, and integrations
- [x] Every action on a presentation checks the user's role in that circle
- [x] Admins can add and edit members, including several people who share a membership, and set their funds
- [x] One circle's data cannot be reached from another circle, and tests prove it for every circle-owned resource.
- [x] Admins can make a member with an account a circle admin, and remove admins. A circle always keeps at least one.
- [x] Admins can invite members by email, and accepting links a new or existing account to the right membership
- [ ] **Next:** Members can sign in and find their circles, themes, and presentations. Today the circle list only includes circles where the user has a role.
- [ ] **Next:** Users can finish resetting a forgotten password in the app's own UI. Only the request page has been built.

## Themes and organizations

- [x] Importing organizations from CSV saves every row, or none if a row has a problem
- [x] An organization's ask is saved with its theme when added, edited, or imported
- [x] An organization can return for funding: each theme keeps its own entry and ask, and importing a name the circle already has asks whether it is the same organization
- [x] Adding a single organization to a theme offers the same choice as importing, so a returning organization is not added twice.
- [x] A theme or presentation can set one funding goal for all of its organizations, and an organization that needs a specific amount can have its own
- [ ] **Next:** Members can see the funding activity of past themes: which organizations were considered, what they asked for, and what the official distribution gave them.

## Slides and templates

- [x] Visual slide editor with text, images, cards, containers, and grids
- [x] Dynamic data in slides, including repeating a layout for each organization
- [x] Circle fonts, image uploads, and slide thumbnails
- [x] Slide transitions
- [x] Reusable presentation templates, including saving a presentation back as a template
- [x] Shared deck builder for presentations and templates
- [x] Slide editor matches the room display
- [x] Creating a presentation from a template brings everything in it: slides, interactions, messages, and settings. Later template changes can be pulled in.

## Live presentations

Websockets and the Redis cache are the two architecture choices that make a presentation feel live. The rest of this section builds on them.

- [x] **Websockets for live updates.** The server pushes slide changes, open interactions, and new totals over ActionCable, so every connected screen updates together without polling or reloading.
- [x] **Redis as a cache in front of the expensive calculations.** Totals are calculated from all member responses in a background job and stored in Redis. A burst of responses is grouped into one recalculation, an update is pushed only if the result changed, and newly connected screens read the stored result instead of recalculating it.
- [x] Room display that follows the presenter in real time
- [x] Presenter controls for starting, ending, and changing slides
- [x] Live allocation graph, leverage bar, and timer
- [x] Live overrides for slide elements
- [ ] **Next:** The live Overview page shows the state of the room: current slide, open interaction, and who has responded.
- [ ] **Next:** The live Settings page has the settings an admin needs mid-presentation, or is removed.

## Member interactions

- [x] Allocation, organization vote, finalist vote, and pledge interactions
- [x] Member screens designed in the visual editor, with the response format generated from the layout
- [x] Opening and closing responses from the presenter controls
- [x] Finalists chosen from vote results
- [x] Member budgets and live member management
- [x] Member screens are easy to read on a phone in light and dark mode. Without a chosen background color they match the member's mode; with one, the text contrasts with it.
- [ ] Richer admin UI for orchestrating interactions across stages
- [ ] Multi-select funding basis in the member screen editor
- [ ] Stricter client-side submit gating tied to the partial-submit checkboxes
- [ ] Member inputs for the remaining field types the server supports, such as text, number, selects, and ranked lists

## Results and transparency

- [ ] **Next:** An admin can declare a presentation the official run, which records its totals as the circle's final distribution. Rehearsals and practice runs never count. A theme has at most one official distribution. The unused `presentation_distributions` table is reserved for this.
- [ ] **Next:** An admin can undo or correct an official distribution, and members can see that it changed.
- [ ] **Next:** Each presentation has a results summary: total votes, allocations, pledges, leverage, and the final amount per organization. Members see totals only.
- [ ] **Next:** Members can privately see their own activity in past presentations: votes, allocations, and pledges.
- [ ] **Next:** The circle dashboard shows totals for money donated and organizations funded from official distributions, in place of the hardcoded values.
- [ ] **Next:** Results can be exported, so a circle can use them in its own accounting software.

## Messaging

- [x] Email and SMS to presentation members through SMTP, MailerLite, Twilio, or Plivo
- [x] Reusable message templates with personalized content

## Payments

Stripe is one optional way for a circle to collect funds, alongside whatever it already uses.

- [ ] A circle can connect its own Stripe account and turn on giving in the app. Money goes straight to the circle; the app never holds it.
- [ ] Members can pay their pledges and contributions through Stripe
- [ ] Members can see the status of their own payments and get a receipt
- [ ] Admins can tell funds paid through Stripe apart from amounts the circle entered itself

## SaaS and onboarding

- [ ] Someone new can sign up, create a circle, and become its admin. Only super admins can create circles today.
- [ ] New circles get guided setup and starter templates
- [ ] Circles can subscribe and manage their plan and billing, most likely as an annual subscription
- [ ] We can support circles and manage accounts from an operator area

## Public pages

- [ ] A real home page in place of the placeholder and the redirect to circles
- [ ] Public About pages for circles, themes, and organizations. The circle page is a stub; the theme and organization pages are missing.

## Branding, settings, and languages

- [x] Circle brand color
- [x] Translation-ready interface with a language picker
- [ ] General, localization, and notification settings do something. Their routes exist, but the pages are empty or missing.
- [ ] Translations for Spanish, French, German, and Brazilian Portuguese. The languages stay disabled until their copy exists.

## Platform and developer experience

- [x] Rails, Inertia, React, and Mantine app with typed routes and serializers
- [x] Searchable, sortable, paginated tables with saved preferences
- [x] Readable URLs that keep working after a rename
- [ ] Tests, type checks, and linting run in CI on every pull request
- [ ] A documented, repeatable production deployment
- [ ] Production file storage and account email delivery are configured, with a sender address that belongs to the app
- [ ] The README explains what the app is and how to set it up
- [ ] An async dropdown library to use in place of passing props for dropdown values
