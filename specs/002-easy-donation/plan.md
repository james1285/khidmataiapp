# Implementation Plan: Easy Donation for Everyone

**Branch**: `002-easy-donation` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

## Summary

Replace the single donor form with four steps. Donations carry their own place (type, name, area) in place of a fixed venue ID. All donor wording lives in one file with English and Urdu versions.

## Technical Context

**Language/Version**: JavaScript, Node.js 20.12+
**Primary Dependencies**: React 19, Tailwind CSS 4, Vite 8 (no new packages)
**Testing**: node --test, plus browser checks at 375px and 1440px
**Project Type**: web

## Constitution Check

| Principle | How the design meets it | Status |
|---|---|---|
| I Food Safety First | Time ranges use the oldest time; unsafe food still goes to compost | PASS |
| II Honest AI | Examples and live results keep their labels | PASS |
| III Demo Never Breaks | Food buttons and examples work offline | PASS |
| IV Secrets on Server | No change to the scan endpoint | PASS |
| V Simple and Tested | Place and safety rules are tested functions; Urdu and English keys are compared by a test | PASS |

## Project Structure

```text
src/text.js      # all donor wording, English and Urdu
src/Donor.jsx    # the four steps
src/data.js      # areas, donor types, donorPlace
src/Welfare.jsx  # address and phone for the rider
src/Impact.jsx   # any donor on the dashboard, homes grouped
tests/           # place, privacy and wording tests
```
