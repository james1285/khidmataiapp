# Feature Specification: Real AI Food Photo Scan

**Feature Branch**: `001-real-food-scan`
**Created**: 2026-12-24
**Status**: Implemented, live AI check pending an API key
**Input**: User description: "Real AI food photo scan: a donor uploads a food photo and real AI fills in food type, servings and dietary tags; donor gives cooking time and storage so safe hours are calculated; falls back safely when offline"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Scan a real food photo (Priority: P1)

A banquet manager photographs leftover food. AI fills in the food type, a serving estimate with its range, and visible dietary tags, so the donation takes seconds to list.

**Why this priority**: it is the core AI promise of the product.

**Independent Test**: upload a photo of food and check that the form fills with details that match it.

**Acceptance Scenarios**:

1. **Given** AI is connected, **When** the donor uploads a food photo, **Then** food type, servings, range and visible tags appear, labelled as a live AI result.
2. **Given** a photo with no food, **When** it is scanned, **Then** the app says no food was found and fills in nothing.
3. **Given** a finished scan, **When** the donor edits any field, **Then** the edit is kept and the score updates.
4. **Given** a scanned photo is broadcast, **When** the rider opens the queue, **Then** the rider sees that photo.

### User Story 2 - Safe hours from cooking time and storage (Priority: P1)

The donor says when the food was cooked and how it was kept. The app works out the safe hours and the route.

**Why this priority**: it protects the people who eat the food.

**Independent Test**: change cooking time and storage and check the safe hours and route.

**Acceptance Scenarios**:

1. **Given** food kept at room temperature, **When** it was cooked 2.6 hours ago, **Then** 1.4 safe hours remain.
2. **Given** a new photo, **When** no cooking time is given, **Then** the donation cannot be broadcast.
3. **Given** 0.5 safe hours or less, **Then** the route is animal feed or compost.
4. **Given** AI reports visible spoilage, **Then** the food goes to compost whatever the cooking time.

### User Story 3 - Keep working when AI is unavailable (Priority: P2)

On stage the internet may fail. The donor sees a clear message and carries on by hand or with a sample.

**Why this priority**: a frozen or misleading screen would ruin a live demo.

**Independent Test**: scan with AI disconnected, then finish a donation by hand.

**Acceptance Scenarios**:

1. **Given** no connection or no key, **When** a photo is scanned, **Then** the photo stays, the reason is shown, and no details are invented.
2. **Given** no connection, **When** a sample is chosen, **Then** it works and is labelled as a sample.

### Edge Cases

- The file is not a readable image: say so and ask for a JPG or PNG.
- AI takes too long: stop within 25 seconds and offer manual entry.
- AI returns malformed or extreme values: reject or limit them.
- The donor starts another scan before the first ends: only the newest result counts.
- The free AI limit is reached: say so.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST identify food type, serving estimate, serving range and visible dietary tags from an uploaded photo.
- **FR-002**: System MUST label each result as live AI, sample or voice sample.
- **FR-003**: System MUST NOT infer Halal status from a photo.
- **FR-004**: System MUST calculate safe hours from cooking time and storage: 4 hours at room temperature, 6 hours kept hot, 24 hours refrigerated.
- **FR-005**: Donors MUST NOT be able to extend the safe hours. (The shorten-only slider was removed by feature 002.)
- **FR-006**: System MUST require a cooking time before broadcasting.
- **FR-007**: System MUST route food with visible spoilage or 0.5 safe hours or less to animal feed or compost.
- **FR-008**: System MUST explain every scan failure and allow manual entry.
- **FR-009**: System MUST keep the AI credential out of everything sent to the browser.
- **FR-010**: Riders MUST see the uploaded photo.

### Key Entities

- **Scan result**: food found or not, food type, servings, range, visible tags, spoilage flag.
- **Donation**: scan details plus venue, cooking time, storage, safe-until time, OTP and optional photo.

- **Update 2026-12-25**: When the main Gemini model is busy, slow or out of quota, the system MUST try other Gemini models before showing an error. If a model has not answered in 2.5 seconds, the next one is asked at the same time and the first good answer is used.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A donor can go from photo to broadcast in under 60 seconds.
- **SC-002**: Every scan ends in a result or a clear message within 25 seconds.
- **SC-003**: 100% of food at or below 0.5 safe hours is routed away from people.
- **SC-004**: The full sample demo works with no internet.

## Assumptions

- Storage limits are cautious demo rules and need review by a food safety expert before real use.
- Serving counts from one photo are estimates; the donor confirms them.
- Out of scope: real voice recognition, accounts, live GPS, permanent storage.
