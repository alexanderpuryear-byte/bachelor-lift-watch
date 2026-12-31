# Step 10: accessibility report

Automated checks and scripted keyboard use, in Chrome, Firefox and WebKit on Linux. **No screen reader and no phone was used.** Passing these does not make a site accessible. It removes the known faults.

## The replay bug

| | Live site | Refinement |
|---|---|---|
| Checks passed | 7 of 33 | 33 of 33 |
| Readings that matched what was on screen | 510 of 858 | 858 of 858 |
| Lift statuses that matched the raw record | | 7,490 of 7,490 |

**Cause.** Two faults. The spoken sentence was built before the replay state finished updating, so it carried the previous moment's statuses. A sentence already waiting to be spoken was never cancelled.

**Fix.** One function reads the record for a day and minute. Everything on screen and everything spoken comes from its answer. A new sentence replaces a waiting one. Leaving or changing day clears it.

**December 24, 11:00 AM** now says: "11:00 AM. On hold: Outback, Cloudchaser, Pine Marten, Skyliner, Red Chair, Sunrise and Rainbow. Closed: Northwest and Summit." Back at 9:15 AM it says 9:15 AM's statuses.

**Tested:** picking an event, playing, pausing, restarting, fast scrubbing, both directions, keyboard, leaving and reopening, changing day, and waiting announcements. The test is `tests/replay.mjs`. It checks every moment of all 14 replayable days in the test record. The December 24 case is also run in Firefox and WebKit.

## Other results

| Area | Result |
|---|---|
| Automated and keyboard suite | 42 of 42 |
| Text at 200% | 16 of 16, no sideways scrolling |
| Mountain frame and focus | 20 of 20. The live site passes 4 |
| Odd nights and failures | 87 of 87 |
| Layout, 240 screen states | No overlaps |
| Firefox | 23 of 23 |
| WebKit on Linux | 23 of 23 |

## The slider on How It Works

- Name: "Outback operating time as a percentage of scheduled hours". It follows the chosen lift.
- Value: "50% of the scheduled day, 7.1 points".
- Works with arrow keys, Page Up, Page Down, Home and End, from 0 to 100.
- Changing the lift updates the name, weight, percentage and points together.

## What is announced, and when

- One announcement after a chair drag, not one per day passed.
- One sentence when a day changes.
- Replay speaks when you jump or pause. It stays quiet while playing, or it would never stop.

## Known gaps

1. **VoiceOver has not been heard.** The ten-minute list is in `STEP10_MOBILE_TEST_CHECKLIST.md`.
2. Under 360 px wide, replay shows names without the symbol beside them. The line and the list still carry it.
3. Pine Marten and Red Chair are close together on small phones. The lift list below does the same job with bigger targets.
4. Color is never the only sign. Outdoor readability needs a real screen in real sun.
