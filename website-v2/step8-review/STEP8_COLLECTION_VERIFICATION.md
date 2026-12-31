# Step 8: collection through 4 PM

**The extension works. The 3:45 PM and 4:00 PM checks for December 30, 2026 are saved and valid. I changed nothing in the collector.**

Source: `data/days/2026-12-30.json` on `main`. December 30 is the first day of the new schedule and the only finished one so far.

## The last checks of the day

| Slot | Saved at (Pacific) | Source | Lifts in the file | Open | Closed |
|---|---|---|---|---|---|
| 3:15 PM | 15:15:01 | api | 14 | 12 | 2 |
| 3:30 PM | 15:30:01 | api | 14 | 12 | 2 |
| **3:45 PM** | **15:45:01** | api | 14 | 6 | 8 |
| **4:00 PM** | **16:00:00** | api | 14 | 6 | 8 |
| 4:14 PM, an extra | 16:14:54 | api | 14 | 0 | 14 |

At 3:45 Alpenglow, Cloudchaser, Early Riser, Lava Tube, Rainbow and Outback had closed. All six post a 3:30 PM close.

## Every check that day

- All 29 scheduled times are there, 9:00 AM to 4:00 PM. None failed.
- Six extras are there too: 9:26, 10:56, 11:40, 12:25, 2:29 and 4:14. They came from the backup schedule.

| Question | Answer |
|---|---|
| Duplicates? | No slot is saved twice. The six extras are separate, real observations at their own times |
| Right timezone? | Yes. Slot names and saved times agree in Pacific time |
| Daylight saving? | The collector asks for America/Los_Angeles time by name. The backup schedule covers 4 PM in both standard and daylight time. The next change, March 14, 2027, has not happened yet, so this is read from the code and tested in the website, not observed in the collector |
| Primary and backup consistent? | Both run the same script and write the same fields |
| Does scoring see the new checks? | Yes. See below |

## What the later checks do to the score

| December 30 | Daily Lift Score |
|---|---|
| Every check | 64.8535% |
| Without 3:45, 4:00 and 4:14 | 64.8535% |

- Scheduled time per lift is the same with and without the later checks. No lift gained a minute.
- Lifts that close at 3:30 earn nothing from later checks, even if a later check says open.
- Lifts that close at 4:00 do depend on them. In a test, a Skyliner closing first seen at 3:45 took off exactly the last 15 minutes. Before the extension that closing would have been invisible.

## One optional correction, not made

The backup saves an extra check when its own run starts more than ten minutes after the last one. The 4:14 PM extra is after the intended last check, because the collector accepts runs until 4:15. No scored lift is scheduled past 4:00, so it cannot move a score.

If you want exactly 29 checks a day, the collector would need to accept only the scheduled slots. That is a separate change to `scripts/collect.mjs`. I recommend leaving it. The extras are a useful safety net.
