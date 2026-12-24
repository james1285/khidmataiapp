# Feature Specification: Easy Donation for Everyone

**Feature Branch**: `002-easy-donation`
**Created**: 2026-12-25
**Status**: Implemented
**Input**: User description: "make this app easy for everyone, like even for individual, for resturant owners, and others. There should be a app, where people can send their leftover food to NGOs, every non technical should be able to use it."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Send food in a few easy steps (Priority: P1)

A person with no technical skill sends leftover food by answering one simple question at a time with large buttons.

**Why this priority**: it is the purpose of the app.
**Independent Test**: complete a donation on a phone without typing the food name or opening any help.

**Acceptance Scenarios**:

1. **Given** a phone, **When** the donor opens the app, **Then** they see one step at a time: food, freshness, pickup, check and send.
2. **Given** a step is incomplete, **When** they tap Next, **Then** the app says in plain words what is missing.
3. **Given** a photo or a food button, **Then** either one can fill in the food name.
4. **Given** the donation is sent, **Then** they see a 4-digit code, what happens next, and live status.

### User Story 2 - Any kind of donor (Priority: P1)

Homes, restaurants, wedding halls, factories, shops and others can donate from any listed Karachi area.

**Independent Test**: donate from a home in an area with no sample venue and check that a hub is matched.

**Acceptance Scenarios**:

1. **Given** a home donor, **Then** a business name is not asked for, and the public dashboard shows only "Home donors".
2. **Given** a pickup address, **Then** the rider sees it with the phone number, if one was given.

### User Story 3 - Use it in Urdu (Priority: P2)

The donor can switch every donor step to Urdu, read right to left.

**Independent Test**: switch to Urdu and complete a donation.

### User Story 4 - Send it by Bykea or inDrive (Priority: P2)

A restaurant that cannot wait for an NGO rider books its own ride to the matched NGO.

**Independent Test**: send food, open the ride option, copy the details, mark the ride as booked, then receive it in the NGO tab.

**Acceptance Scenarios**:

1. **Given** food is waiting for a rider, **Then** the donor can copy pickup and drop-off details and open Bykea or inDrive.
2. **Given** the donor marks the ride as booked, **Then** the NGO sees it as coming by ride and confirms it with the code.
3. **Given** the food is unsafe for people, **Then** the ride option is not offered.

### Edge Cases

- Food too old: explain kindly that it will go to animals or compost.
- Going back keeps every answer.
- Photo scan fails: the food buttons still work.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST show one question group per step, with a way back.
- **FR-002**: System MUST accept homes, restaurants, wedding halls, factories, shops and others.
- **FR-003**: System MUST collect area and address, and MAY collect a phone number.
- **FR-004**: System MUST NOT show a home donor's name on the dashboard.
- **FR-005**: System MUST treat a cooking-time range as its oldest time, except the open-ended last choice, which counts as 24 hours.
- **FR-006**: System MUST offer all donor steps in English and Urdu.
- **FR-008**: System MUST say that the donor books and pays in the ride app, and should call the NGO first.
- **FR-007**: System MUST state that no real rider is sent in the demo.

This replaces the shorten-only slider of feature 001 (FR-005 there). Donors now pick a cooking time and storage only.

## Success Criteria *(mandatory)*

- **SC-001**: A donation can be sent in under 60 seconds with at most two typed fields for a home donor.
- **SC-002**: All main buttons are at least 44 pixels tall on a 375-pixel phone.
- **SC-003**: No technical words appear in the donor steps.

## Assumptions

- Urdu wording needs a check by a native speaker before launch.
- Rides are booked by the donor in the Bykea or inDrive app. Booking from inside KhidmatAI would need an agreement with those companies.
- Real NGO accounts, SMS alerts and stored donations are out of scope for the prototype.

## Update 2026-12-25: care and support

- **FR-009**: The first screen MUST show a caring message in English and Urdu, with an animation that stops for people who turn motion off.
- **FR-010**: The app MUST show a support number with call and WhatsApp buttons, and MUST hide the section while no valid number is set.

## Update 2026-12-25: more foods, choose an NGO, more ride apps

- **FR-011**: Donors MUST be able to choose several foods. With more than one, the app MUST ask for the time of the oldest food.
- **FR-012**: After the address, donors MUST be able to choose an NGO, nearest first. The nearest with room is already chosen. Food that is unsafe for people skips this step.
- **FR-013**: The NGO / Rider tab MUST offer an NGO rider or a ride with Bykea, inDrive or Yango. Careem and Uber are left out because their rides have closed in Pakistan.
- **FR-014**: The app MUST say that the food is free and the ride is paid in the ride app.

The steps are now: food, freshness, pickup, NGO, send.

## Update 2026-12-25: choose how to send

- **FR-015**: Donors MUST see every way to send the food: Bykea, inDrive, Yango, an NGO rider, or taking it themselves, with who pays. This replaces FR-013.
- **FR-016**: The NGO / Rider tab MUST show only the food, the route in words, the ways to send it and the code check. The route map, priority list and match details are removed from it.
- **FR-017**: Food that is unsafe for people MUST NOT be offered to ride apps or NGOs.
