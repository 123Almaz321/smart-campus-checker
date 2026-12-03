# Shared contract — code-based and low-code solutions

Both solutions implement exactly this contract. The booking rules are not changed to favour either approach.

## User story
As a student, I want to check whether the campus room is free for a future start time and duration, so that I get a clear Available / Unavailable decision with a reason.

## Fictional data
| Item | Value |
| --- | --- |
| Room | Room 101 — Kepler Hall (fictional), one room only |
| Current time | 09:00 (fixed, fictional) |
| Booking 1 | Intro Physics Lecture, 10:00–11:00 |
| Booking 2 | Study Group, 13:00–14:00 |
| Room status | Open by default; "blocked" is a switch for the test |

## Inputs
| Input | Type | Rule |
| --- | --- | --- |
| Start time | text `HH:MM` | must be a valid time and later than 09:00 |
| Duration | whole minutes | 1–120 |
| Blocked flag | boolean | true = room under maintenance |
| Bookings | fixed list above | read-only |

## Outputs
| Output | Values |
| --- | --- |
| `available` | true / false |
| `reasonCode` | `AVAILABLE`, `OVERLAP`, `ROOM_BLOCKED`, `PAST_START`, `INVALID_DURATION`, `INVALID_INPUT` |
| `message` | short human-readable text shown on screen |

Order of checks: input format → AC1 (future start) → AC2 (duration) → end by 24:00 → AC4 (blocked) → AC3 (overlap). Intervals are half-open: a booking that ends at 11:00 does not overlap one that starts at 11:00.

## Acceptance criteria
| ID | Criterion |
| --- | --- |
| AC1 | Start time must be in the future. |
| AC2 | Duration must be greater than zero and at most 120 minutes. |
| AC3 | Overlapping bookings are unavailable. |
| AC4 | Blocked room is unavailable. |
| AC5 | Display a clear decision without changing existing bookings. |
| AC6 | Invalid input receives understandable feedback. |

## Common test set (prepared before implementation)
| ID | Start | Duration | Blocked | Expected `reasonCode` | Expected decision |
| --- | --- | --- | --- | --- | --- |
| T1 | 15:00 | 60 | no | AVAILABLE | Available |
| T2 | 10:30 | 60 | no | OVERLAP | Unavailable |
| T3 | 15:00 | 60 | yes | ROOM_BLOCKED | Unavailable |
| T4 | 15:00 | 0 | no | INVALID_DURATION | validation error |
| T5 | 15:00 | 121 | no | INVALID_DURATION | validation error |
| T6 | 08:00 | 30 | no | PAST_START | validation error |
| T7 | 11:00 | 120 | no | AVAILABLE | Available (ends 13:00, touches both bookings) |
| T8 | after T1–T7 | — | — | bookings identical | unchanged |
