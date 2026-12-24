# Data Model

## ScanResult (server → browser)

| Field | Type | Rule |
|---|---|---|
| isFood | boolean | false means nothing is filled in |
| foodType | string | 1 to 60 characters |
| servings | integer | 1 to 2000, inside the range |
| servingsLow, servingsHigh | integer | 1 to 2000, low ≤ high |
| tags | string[] | Vegetarian, Mild Spice, Medium Spice, Contains Gluten, Contains Dairy. Never Halal |
| spoilage | boolean | true forces compost |

## Donation form additions

| Field | Type | Rule |
|---|---|---|
| preppedAt | time or null | null blocks broadcast |
| storage | room, hot, fridge | sets the time limit |
| capUntil | time or null | donor's shorter limit |
| spoiled | boolean | copied from the scan |
| photo | data URL or null | shrunken photo, kept in memory only |

Safe hours = 0 if spoiled or no cooking time, otherwise the smaller of (limit − hours since cooking) and the donor's shorter limit.
