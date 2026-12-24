# Implementation Plan: Real AI Food Photo Scan

**Branch**: `001-real-food-scan` | **Date**: 2026-12-24 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-real-food-scan/spec.md`

## Summary

The browser shrinks the photo and posts it to `/api/scan` on the app's own local server. The server adds the secret key, asks Gemini for schema-limited JSON, checks it and returns a small result. Safe hours are calculated in plain code, never by AI.

## Technical Context

**Language/Version**: JavaScript, Node.js 20.12+
**Primary Dependencies**: React 19, Tailwind CSS 4, Vite 8 (no new packages)
**Storage**: N/A
**Testing**: node --test
**Target Platform**: Modern browsers, plus a local Node server for live AI
**Project Type**: web
**Performance Goals**: every scan ends within 25 seconds
**Constraints**: offline-capable samples, key never in the browser
**Scale/Scope**: one demo machine, three views

## Constitution Check

| Principle | How the design meets it | Status |
|---|---|---|
| I Food Safety First | `safeHoursOf` uses donor facts only; AI can only force compost | PASS |
| II Honest AI | Source label on each result; failures never fill the form | PASS |
| III Demo Never Breaks | Samples are local; time limits at both ends | PASS |
| IV Secrets on Server | Key read from `.env` by the server only; `store: false` sent to Gemini | PASS |
| V Simple and Tested | One server file, no new packages, tests for rules and contract | PASS |

Re-checked after design: PASS.

## Project Structure

### Documentation (this feature)

```text
specs/001-real-food-scan/
├── spec.md, plan.md, research.md, data-model.md, quickstart.md, tasks.md
├── contracts/scan-api.md
└── checklists/requirements.md
```

### Source Code (repository root)

```text
server/scan.js        # /api/scan: checks input, calls Gemini, checks output
src/scan.js           # shrinks photo, calls /api/scan, error messages
src/data.js           # safeHoursOf and storage limits
src/Donor.jsx         # scanner, storage, cooking time, source labels
src/Welfare.jsx       # donor photo in the rider queue
vite.config.js        # mounts /api/scan for dev and preview
tests/                # node --test
```

**Structure Decision**: keep the single project. The Vite server also hosts the endpoint, so one command starts everything.
