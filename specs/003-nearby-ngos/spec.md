# Feature Specification: Real NGOs Near Me

**Feature Branch**: `003-nearby-ngos` | **Created**: 2026-12-25 | **Status**: Implemented
**Input**: "add ngos, also it should detech your near NGO who provide free food to people."

## User Scenarios & Testing

### User Story 1 - Find free food nearby (Priority: P1)

Anyone opens "Near me", shares their location or chooses an area, and sees free-food NGOs nearest first.

**Acceptance Scenarios**:

1. **Given** location is allowed, **Then** NGOs are sorted by distance, with a call button and a map button.
2. **Given** location is refused or fails, **Then** a plain message asks the user to choose an area.
3. **Given** the user is outside Karachi, **Then** the app says that only Karachi is covered.

### User Story 2 - Send food to a real nearby NGO (Priority: P1)

A donor's food is matched to the nearest listed NGO, using their location when shared.

**Acceptance Scenarios**:

1. **Given** a shared location, **Then** distance is measured from it, not from the centre of the area.
2. **Given** the donor sends the food by ride, **Then** the NGO's address and phone number are shown.

## Requirements

- **FR-001**: Every NGO MUST have a public source, an address and a phone number.
- **FR-002**: The app MUST ask users to call first, and MUST NOT claim a partnership.
- **FR-003**: Location MUST be asked for only after a tap, and MUST NOT leave the app.
- **FR-004**: Invented capacity numbers MUST be labelled as demo numbers.
- **FR-005**: All new wording MUST exist in English and Urdu.

## Success Criteria

- **SC-001**: A user sees the nearest NGO in two taps.
- **SC-002**: The list still works when location is refused.

## Assumptions

- Karachi only. Distances are estimates. Listings need a phone check before real use.
