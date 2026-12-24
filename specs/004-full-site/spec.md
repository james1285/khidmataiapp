# Feature Specification: Full Site with Menu and Information Pages

**Feature Branch**: `004-full-site`
**Created**: 2026-12-25
**Status**: Implemented
**Input**: User description: "Also make an option how to send free food guide, also make menu, home, contact us about us, make it fully professional app. also if we open this on web, it the UI/UX should be optimized."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Find the way (Priority: P1)

A new visitor opens Home and understands what the app does and where to go.

**Independent Test**: from Home, reach every page in at most two taps on a phone.

1. **Given** a phone or tablet, **Then** a bottom bar shows the five main pages and a menu button lists all eight.
2. **Given** a computer, **Then** all pages are in the top menu.
3. **Given** any page, **Then** the Back button and a copied link return to it.

### User Story 2 - Learn how to send food (Priority: P1)

A first-time donor reads six short steps, packing advice and common questions.

### User Story 3 - Trust and contact (Priority: P2)

A visitor reads who built the app, its limits, and how to get help.

## Requirements *(mandatory)*

- **FR-001**: The app MUST have Home, Give food, Near me NGO, NGO / Rider, Impact, How to send food, About us and Contact us.
- **FR-002**: Home, guide, About, Contact, menu and footer MUST be in English and Urdu.
- **FR-003**: Layouts MUST use the width of a computer screen and MUST NOT scroll sideways from 320 pixels up.
- **FR-004**: A half-filled donation MUST survive a visit to another page.
- **FR-005**: Contact us MUST show the support number when set, and otherwise say it is coming soon. This replaces the hiding rule in FR-010 of feature 002.
- **FR-006**: Facts from outside MUST name their source. The app MUST say it is a prototype without NGO partners.

## Success Criteria *(mandatory)*

- **SC-001**: No sideways scroll on any page from 320 to 1920 pixels.

## Assumptions

- Team names and a contact email are not shown until the team provides them.

## Update 2026-12-25: fuller Home page

- Home MUST also show Pakistan's food waste, our story, who can give food, NGOs to call, and common questions.
- Every figure MUST be about Pakistan, link to its source, and say so when it is our own estimate.
- The 49 million meals a day is an estimate: 30.75 / 631 million tonnes of household waste, times the UN's 1 billion meals a day.
- Not used: 212 kg per person, because sources disagree on what it counts.
