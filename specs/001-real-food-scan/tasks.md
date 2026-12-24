# Tasks: Real AI Food Photo Scan

**Input**: Design documents from `/specs/001-real-food-scan/`
**Tests**: required by constitution principle V.

## Phase 1: Setup

- [X] T001 Add `.env`, `.env.example` and `.gitignore` in the repository root
- [X] T002 Add `start` and `test` scripts in package.json

## Phase 2: Foundational

- [X] T003 [P] Write contract tests for the scan endpoint in tests/scan.test.js
- [X] T004 [P] Write safe-hours and routing tests in tests/safety.test.js

## Phase 3: User Story 1 - Scan a real food photo (P1) 🎯 MVP

**Goal**: a real photo fills the form. **Independent test**: upload a food photo and compare the details.

- [X] T005 [US1] Implement the scan endpoint in server/scan.js
- [X] T006 [US1] Mount the endpoint for dev and preview in vite.config.js
- [X] T007 [P] [US1] Implement photo shrinking and the scan request in src/scan.js
- [X] T008 [US1] Connect the scanner, source labels and serving range in src/Donor.jsx
- [X] T009 [US1] Show the donor's photo to riders in src/Welfare.jsx

## Phase 4: User Story 2 - Safe hours from cooking time and storage (P1)

**Goal**: rules decide safety. **Independent test**: change cooking time and storage, check the route.

- [X] T010 [US2] Implement `safeHoursOf` and storage limits in src/data.js
- [X] T011 [US2] Add storage, cooking-time shortcuts and the capped slider in src/Donor.jsx

## Phase 5: User Story 3 - Keep working when AI is unavailable (P2)

**Goal**: clear failures. **Independent test**: scan with no key, finish by hand.

- [X] T012 [US3] Add failure messages and manual entry in src/scan.js and src/Donor.jsx

## Phase 6: Polish

- [X] T013 Run `npm test` and `npm run build`, and check the key is absent from dist/index.html
- [X] T014 Test success, no-food, spoilage, failure and phone layout in the browser
- [ ] T015 Scan a real photo with a real Gemini key, following specs/001-real-food-scan/quickstart.md

## Dependencies

Setup → tests → US1 and US2 → US3 → Polish. T010 comes before T011. T015 needs the project owner's API key.
Parallel: T003 with T004; T007 with T005. MVP: US1 plus US2, because a scan without safety rules must not ship.
