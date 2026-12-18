# Questions for the user

The run was unattended (`viz-auto`). Each question is keyed by the row it settles and carries the recommended answer the docs used meanwhile. Answer with "yes" or a correction; `viz-iterate` re-runs from the earliest block an answer changes.

## docs/domain-situation.md

❓ **domain O1** - **Primary user**: Is the primary user a volunteer coordinator of a cycling club (assumed persona "Hannah"), planning the season at a January committee meeting, reading everyday charts only? Are April–October the riding season?

➡️ Yes.

---

❓ **domain O2** - **Good riding day**: What makes a day good to ride?

➡️ Under 1 mm of rain, a high of at least 10 °C and wind of at most 6 m/s.

---

❓ **domain O3** - **Rained-out day**: What counts as rain that cancels a ride? The answer to "will tomorrow be dry?" depends on it (33 % at 0.1 mm, 39 % at 1 mm, 48 % at 2.5 mm).

➡️ 1 mm or more in a day.

---

❓ **domain O4** - **Weekends or all days**: Weekend days only, or all days?

➡️ All days; weather has no weekday cycle and weekends alone leave only 32–38 days a month.

---

❓ **domain O5** - **Moment of use**: Is the January planning meeting the real moment of use, rather than the evening before a ride?

➡️ Yes; the data is history, so it can't make a go/no-go call for one weekend.

---

❓ **domain O6** - **Committee as audience**: Does the committee need its own view?

➡️ No; the coordinator presents.

---

❓ **domain O7** - **Questions 2, 3 and 5**: Are "can I count on a month", "what spoils the other months" and "does the wait differ by season" questions the coordinator asks?

➡️ Yes.

---

❓ **domain O8** - **The `weather` label**: Do you trust it?

➡️ No; it drifts across years and contradicts the rain amount, so measurements decide.

---

❓ **domain O9** - **Station and units**: Which station, and are the units mm, °C and m/s?

➡️ Seattle airport station, mm, °C, m/s.

---

## Later blocks, prototypes and the app

❓ **data O3** - **Pool four years**: Pool 2012–2015 into one share per month, with the per-year spread shown as dots, rather than 48 separate month-years?

➡️ Yes.

---

❓ **data O4; task O2** - **Wait counted from each rained-out day**: Count days-until-dry from every rained-out day, not once per spell? Counting per spell makes waits look shorter, because 199 spells average 2.5 days but the days inside them sit in longer spells.

➡️ Every rained-out day: a cancelled ride falls on a random wet day.

---

❓ **task O1** - **Primary tasks**: Are "rank the months" and "how long until the rain stops, by season" the two primary tasks, with "what to pack" a briefing only?

➡️ Yes.

---

❓ **encoding O1, O2** - **Default order and the tail**: Calendar order by default with ranked on demand? Fold waits of 5 or more days into one bar?

➡️ Yes to both.

---

❓ **idioms O1** - **Fixed thresholds**: Should the 1 mm rain threshold be a control the user can change? It moves the dry-tomorrow share from 33 % to 48 % across 0.1–2.5 mm.

➡️ No; the committee agrees one definition once.

---

❓ **idioms O2** - **Re-sort toggle**: Is a re-sort toggle enough, or should ranked bars be the default?

➡️ Toggle, calendar order default.

---

❓ **shared O1** - **Thin sample on the link**: A selected month has 7 (July) to 72 (December) rained-out days behind the overlay. Show it with its n printed?

➡️ Yes, with a warning under 15 days.

---

❓ **prototype q1-months P15; q4-rain-wait section 8** - **Chosen designs**: Calendar columns for Q1 and grouped columns for Q4, over ranked bars and the dumbbell?

➡️ Yes; rate all eight designs with the feedback pill and `viz-iterate` will redo the choice.

---

❓ **app A2, A12–A14, A22, A29–A32** - **Application**: Persona and moment (A2), the three KPIs per screen and the 75 % bar (A12–A14), build rather than buy (A22), no write action (A29), where it deploys and the success metric (A30–A32).

➡️ As written in that file.
