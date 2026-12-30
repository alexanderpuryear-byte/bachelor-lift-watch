# Creative direction

Step 3 of the V2 redesign. Research and strategy. No concepts, wireframes, prototypes or artwork.

December 30, 2026. Data through December 29, 2026: 18 open days, Season Lift Score 37.4%.

**How to read it.** *Observed* means I saw it on the site. *Measured* means calculated from our own data or terrain. *Published* means someone else reported it, with a link in section 23. Everything else is judgment.

---

## 01. Executive creative recommendation

**Make the lift line the only idea on the site.**

A lift line is a length of cable with a day recorded on it. Everything we want to show can be built from that one object:

- On the mountain, nine lines in their real places.
- Stood upright at true height, the same nine lines become a chart. The lit part of the total height is the Daily Lift Score.
- Stacked, they become one day in the season.
- Side by side, the days become the season.

This is not a metaphor. It is the arithmetic. A lift's weight is its share of the total vertical, so lit height divided by total height *is* the score. I tested it on all 18 days. The nine contributions add up to every daily score exactly.

So the site's hardest idea, weighting by vertical, does not need a paragraph. It needs one movement.

Five decisions follow:

1. **Signature interaction: stand the lifts up.** The mountain turns into its own score, and back. The season stays the control beneath it.
2. **Mountain: ruled, not photographed.** Ledger lines that rise over Mt. Bachelor's real elevation. The ledger and the mountain become one drawing.
3. **Phone: see it from Bend.** From the current north view, the nine lifts fill a strip only 150 px tall on a phone. From the direction of Bend, the same lifts fill up to about 324 px.
4. **Larry keeps the ledger.** He writes in the margin only when the data gives him something to write.
5. **Time is the product.** Other places show what is open now. Nobody I found keeps what happened.

---

## 02. Research methodology and limitations

I opened 16 sites in a real desktop Chrome browser at about 1400x870. I read published case studies, jury scores and research for the rest. I also measured our own data and terrain to test ideas before recommending them.

| Level | Meaning | Sites |
|---|---|---|
| **Used** | Opened and operated at least one interaction | Messenger, Igloo Inc, Lando Norris, Persepolis Reimagined, Don't Board Me, Electricity Maps, Show Your Stripes, earth, Mechanical Watch, Human Terrain, The Deep Sea |
| **Viewed** | Opened and looked, little or no operation | Bruno Simon (start screen only), Google Earth Timelapse, NSIDC Charctic, PeakVisor, OpenSnow |
| **Read about** | Published descriptions only | FiveThirtyEight 2020 forecast, Wordle, Duolingo, Slopes, Mammut Expedition Baikal, painted ski maps by Niehues and Berann |

Limits that matter:

- **I did not see any reference on a phone.** The browser would not go narrow enough. Mobile comments use published scores and research, and say so.
- One visit each, mostly the opening. I did not finish the long experiences.
- Load timings are single captures on one connection. They are impressions, not benchmarks.
- The Mammut site returned a server error. FiveThirtyEight now redirects to ABC News. The New York Times and Liftie were not accessible in this session. I make no claims from using them.
- I judged sound only by its controls.
- A small set of reference screenshots is in the project files under `website-v2/step3-references`, not here. This repository is public and the images belong to other people.

---

## 03. Reference website library

| Site | Made by | Recognition | Level | Why it is here |
|---|---|---|---|---|
| [Messenger](https://messenger.abeto.co) | abeto | Awwwards Site of the Year 2025 list | Used | A small world with one character |
| [Lando Norris](https://landonorris.com/) | OFF+BRAND | Awwwards Site of the Year 2025 list | Used | One image does the work |
| [Igloo Inc](https://www.igloo.inc/) | abeto | Site of the Year 2024 | Used | Snow, depth and mountains |
| [Don't Board Me](https://dontboardme.com) | The First The Last | Site of the Year 2024 list | Used | Character as layout |
| [Persepolis Reimagined](https://persepolis.getty.edu/) | Media.Monks for Getty | Site of the Year 2022 list | Used | A real place, accurately rebuilt |
| [Bruno Simon](https://bruno-simon.com/) | Bruno Simon | Site of the Year 2019 list | Viewed | Play as navigation |
| [Electricity Maps](https://app.electricitymaps.com/map) | Electricity Maps | None checked | Used | A map driven by a 15-minute time slider |
| [Google Earth Timelapse](https://earthengine.google.com/timelapse/) | Google | None checked | Viewed | Playback of a real place |
| [Show Your Stripes](https://showyourstripes.info/) | Ed Hawkins, University of Reading | None checked | Used | A record that became a symbol |
| [earth](https://earth.nullschool.net) | Not verified | None checked | Used | Data as the whole screen |
| [Mechanical Watch](https://ciechanow.ski/mechanical-watch/) | Bartosz Ciechanowski | None checked | Used | Explaining by letting you handle it |
| [Human Terrain](https://pudding.cool/2018/10/city_3d/) | Matt Daniels, The Pudding | None checked | Used | Data as landscape |
| [The Deep Sea](https://neal.fun/deep-sea/) | Neal Agarwal | None checked | Used | True scale you can feel |
| [PeakVisor, Mt. Bachelor](https://peakvisor.com/ski/usa/oregon/mtbachelor/live) | PeakVisor | None checked | Viewed | Our closest neighbor |
| [OpenSnow, Mt. Bachelor](https://opensnow.com/location/mountbachelor) | OpenSnow | None checked | Viewed | A page skiers check daily |
| [Charctic](https://nsidc.org/sea-ice-today/sea-ice-tools/charctic-interactive-sea-ice-graph) | NSIDC | None checked | Viewed | Many seasons on one chart |

"Site of the Year list" means the site appears on [Awwwards' own Sites of the Year page](https://www.awwwards.com/websites/sites_of_the_year/), which includes several category winners per year.

---

## 04. Individual reference analysis

### 1. Messenger

- **Goal.** A short browser game. You deliver mail around a tiny planet.
- **First three seconds.** White screen, a hand-drawn envelope, the word loading. By about eight seconds, the planet and one yellow button.
- **Hierarchy and composition.** One round world in the middle of flat teal. The title is built into the planet, so logo, picture and place are one object.
- **Type and color.** Blocky lettering drawn for this world. Few colors, ink outlines, no gradients that I saw.
- **Interaction and motion.** You walk. The world turns under you. A sliced white wipe takes you from title to ground.
- **Navigation and disclosure.** None. One character talks to you, one line at a time.
- **Personality.** Comes from drawing and pacing, not jokes.
- **Explore, share, return.** You want to see the other side of the planet. Less reason to return once finished.
- **Feels expensive because** the loader, lettering, speech box and scenery are clearly by the same hand.
- **Weak.** You wait, then press a button, then watch, before doing anything.
- **Mobile.** Not seen. Awwwards developer jury: responsive design 8.40.
- **Wrong for us.** A start button. A world you must cross to reach information.
- **Use this.** Draw everything with one hand. Our loader, labels, lines, chart and Larry must look like one person made them.

### 2. Lando Norris

- **Goal.** Personal brand for a racing driver, and a store.
- **First three seconds.** A flat lime screen with a small spinning mark and the pun "Load Norris". Then a portrait filling the height.
- **Hierarchy.** One face. Name, menu and store are pushed to the corners. A small card shows the next race.
- **Type and color.** A delicate serif set against a heavy sans. Two colors. The lime is so particular that it works as a logo.
- **Interaction and motion.** Moving over the head brings up traces of his helmet, with no caption. Scrolling flips the page to dark green while a signature draws itself.
- **Navigation.** A full-screen menu with four words and four pictures. The current page is struck through.
- **Explore, share, return.** The next race card is the only thing I saw that changes with time.
- **Feels expensive because** one idea, face and helmet, is carried through instead of ten effects.
- **Weak.** After the opening, large type and movement carry little information. Contour lines sit in the background as decoration.
- **Mobile.** Not seen. Developer jury: responsive 7.40, accessibility 7.00.
- **Wrong for us.** Topographic lines as wallpaper. If we draw terrain lines they must be the actual mountain.
- **Use this.** One transformation, tied to the subject, does more than many effects.

### 3. Igloo Inc

- **Goal.** A company page presented as a frozen landscape.
- **First three seconds.** An empty gray-blue screen. The scene had appeared by about ten seconds.
- **Hierarchy.** An igloo in the center, tiny type in the corners. The object is the headline.
- **Type and color.** One small monospaced style. Nearly one hue, from dark slate to white.
- **Depth.** Three ridges, each paler than the last. Haze does more for distance than detail does.
- **Interaction and motion.** Blocks loosen near the cursor and light leaks between them. Scrolling moves the camera, with color fringing along the edges.
- **Navigation.** "Scroll down to discover." The published case study says the interface itself is drawn in WebGL.
- **Feels expensive because** the blocks respond with weight, and light comes from inside.
- **Weak.** Body text is small and pale on pale. The long scroll moves the camera more than it tells you anything.
- **Mobile.** Not seen. Developer jury: responsive 8.40, accessibility 6.60, semantics 6.60.
- **Wrong for us.** Text drawn as graphics, empty waiting, movement between a person and a number.
- **Use this.** Few tones and pale distance make a mountain feel large.

### 4. Don't Board Me

- **Goal.** Sell dog walking and pet visits.
- **First three seconds.** "Bounce a ball to get to the site." It stays there until you do. The second time I opened it, it asked again.
- **Hierarchy.** An enormous dog overlaps an enormous headline. The headline runs behind and around the animal.
- **Type and color.** Condensed red capitals, cream, pink. Flat brush marks. No shading.
- **Interaction and motion.** The dog's hair and leash shift slightly. The gate is a small game.
- **Navigation.** Five plain links and one button at the top. Further down they had shrunk to one small icon.
- **Personality.** The dog does not explain itself. No name, no biography, no speech.
- **Feels expensive because** the character is part of the layout, not placed in a box beside it.
- **Weak.** The gate. Charming once. A tax on every visit after that. Lower down, numbers sit in empty space waiting for animation.
- **Mobile.** Not seen.
- **Wrong for us.** Any gate. A character this large on top of data.
- **Use this.** Character comes from scale, posture and placement. Larry does not need an introduction to have presence.

### 5. Persepolis Reimagined

- **Goal.** Rebuild an ancient city for a museum audience.
- **First captured moment, about six seconds in.** One sentence in the dark, a tree, a circle to continue.
- **Hierarchy.** One line of text at a time. The place appears faintly behind it.
- **Type and color.** A characterful display face at a modest size. Night colors, all close together.
- **Interaction and motion.** Scrolling moves a fixed camera. The published case study says a fixed path let the team control quality and speed.
- **Navigation.** Two round controls, for settings and sound. A thin bar shows progress.
- **Trust.** Published: curators and a historian were consulted, and satellite data was the starting point.
- **Feels expensive because** the pace is confident and the reconstruction is researched.
- **Weak.** A fixed journey. If you know what you want to see, you cannot go there.
- **Mobile.** Not seen. Developer jury: responsive 8.00, performance 7.20.
- **Wrong for us.** A story told at its own speed. Our visitor is standing in a parking lot.
- **Use this.** Accuracy is part of the beauty. Say, in one line, that the mountain is drawn from real elevation.

### 6. Bruno Simon

- **Goal.** A developer's portfolio you drive around.
- **First captured moment, eight seconds in.** A glowing ring on a grid. A click brought a small truck and "Click to start".
- **Hierarchy.** Everything hides behind the vehicle.
- **Detail.** "Click to start" is hand-lettered, with a drawn arrow. The instruction belongs to the world.
- **Weak.** Information is a reward for play. That suits a portfolio and nothing we do.
- **Mobile.** Not seen.
- **Wrong for us.** A game in front of a number.
- **Use this.** Care in places nobody asked for. Our tab, our link preview and our print view can carry the same care.

### 7. Electricity Maps

- **Goal.** Show where electricity comes from, region by region, over time.
- **First three seconds.** A cookie notice and a "Which map layer do you want to start with?" window over the map. Two interruptions before one fact.
- **Hierarchy.** After that, the map is everything. Date and time float at the top. The slider sits bottom left. The key sits bottom right.
- **Interaction.** Dragging the slider recolors the map. A small red signal marks the live moment. When I moved into the past, it disappeared and a return arrow woke up. The future part of the track is dashed.
- **Navigation.** Date steps and layer are kept in the address, so a view can be sent.
- **Explore and return.** Search any place. Check again tomorrow.
- **Weak.** A software sidebar takes about a seventh of the screen. In one step backward the map barely changed, and nothing told me what did.
- **Mobile.** Not seen.
- **Wrong for us.** Setup before content. Product-software styling.
- **Use this.** Three things. Mark known, carried and unknown time differently on the track. Always offer one tap back to the latest day. **And say what changed**, because the eye misses small map changes.

### 8. Google Earth Timelapse

- **Goal.** Play back decades of satellite pictures.
- **Observed.** Years move along a bar at the bottom while the picture changes. A list of ready-made places sits beside it. Playback had started by itself on my second visit.
- **Hierarchy.** Picture first, but squeezed by a header, a banner and a side list.
- **Encourages exploration** by naming places worth seeing. Without the list you would not know where to look.
- **Weak.** Autoplay takes control before you know what you are watching.
- **Mobile.** Not seen.
- **Wrong for us.** Starting playback for people.
- **Use this.** Offer the interesting days by name. "The day seven lifts ran all day" is a better door than a play button.

### 9. Show Your Stripes

- **Goal.** Show long-term temperature change to anyone.
- **First three seconds.** A block of vertical stripes, blue to red. No axis needed to feel it.
- **Disclosure.** Four versions of the same data: stripes, labeled stripes, bars, bars with a scale. I switched to the last one. It added a zero line, units and a baseline without changing the shape.
- **Sharing.** Published: more than a million downloads, and it appeared on trams, clothes and newspaper covers. Its creator credits simplicity and free use.
- **Weak.** The page around it is a plain tool.
- **Mobile.** Not seen.
- **Wrong for us.** Taking away the scale on the main page. Our numbers are disputed. Theirs are the point of departure.
- **Use this.** One order, one rule, one mark per period, and never change it. That is how a chart becomes a flag.

### 10. earth

- **Goal.** Show wind around the planet.
- **First three seconds.** No headline, no welcome. A globe on black with moving wind. It was complete in my first capture.
- **Hierarchy.** One word in a corner opens every control.
- **Interaction.** Drag, step through time, switch layers. The address records date, layer and view.
- **Weak.** The menu is a wall of codes. It rewards people who already know.
- **Mobile.** Not seen.
- **Wrong for us.** Unlabeled controls. Constant motion where the data is a daily record.
- **Use this.** Confidence. The data is on the screen when you arrive, and nothing introduces it.

### 11. Mechanical Watch

- **Goal.** Teach how a watch works.
- **First three seconds.** A title, two paragraphs, and the top of a watch you are told you can drag.
- **Interaction.** The models I tried each had one slider and one idea. Parts keep one color in both the text and the model.
- **Motion.** The author says all animation can be paused from one link near the top.
- **Personality.** Patience. No jokes and no decoration.
- **Weak.** Very long. That is right for the subject and wrong for a homepage.
- **Mobile.** Not seen.
- **Wrong for us.** Length.
- **Use this.** On the math page, one claim, one thing to move. Color the word the way the picture is colored.

### 12. Human Terrain

- **Goal.** Show world population as height.
- **First three seconds.** A title over a faded map that is already the real thing.
- **Hierarchy.** Then the map alone, with three tabs: then, now, and change between them.
- **Interaction.** A small tour with "1 of 8" sits in a corner and can be folded away.
- **Weak.** Dense areas hide what is behind them. Heights are hard to compare in perspective.
- **Mobile.** Not seen.
- **Wrong for us.** Reading values from a tilted view.
- **Use this.** Separate feeling from measuring. Use the mountain for place. Stand things upright when someone needs to compare.

### 13. The Deep Sea

- **Goal.** Show how deep the ocean is.
- **First three seconds.** Sky, a wave, a title. You already know which way to go.
- **Interaction.** Ordinary scrolling is the depth scale. The background darkens and animals appear at their real depth. A short scroll took me to 302 meters.
- **Copy.** A name and a depth. Almost nothing else.
- **Weak.** One long direction, with nowhere to return to.
- **Mobile.** Not seen. The structure is a simple column.
- **Wrong for us.** Making people travel to reach a fact.
- **Use this.** Let true scale do the explaining. Northwest has about four times the vertical of Rainbow. Nobody forgets that once they have seen it.

### 14. PeakVisor's Mt. Bachelor page

- **Goal.** Current status, trails and snow for one resort.
- **First captured moment.** A topographic map with trail colors, and a list of 15 lifts with open, closed, on hold or no status.
- **Hierarchy.** Map and list have equal weight. Below them, white cards for slopes, season and snow.
- **Useful.** Lift, hours and state in one row. Quick for someone about to drive.
- **Weak for our question.** Everything is about now. I saw nothing on the page about yesterday or the season so far.
- **Mobile.** Not seen.
- **Wrong for us.** Competing here. Live status is already served, by them and by the resort's own app.
- **Use this.** It defines us by contrast. They answer "is it open". We answer "how often is it open".

### Shorter notes

- **OpenSnow.** Past days, now, and coming days on one line. The center column is today. Skiers already read time this way.
- **Charctic.** Many years as thin lines with the current one picked out. A sound model for later seasons. The page itself says it is built for desktops.
- **FiveThirtyEight.** Published: many 2016 readers took win probability for vote share. The 2020 version replaced the bar with many small outcomes, and a cartoon fox in the margin helped people read the charts.
- **Wordle.** Published: the emoji grid was invented by a player, then built in. Its maker wanted about three minutes a day and nothing more.
- **Duolingo.** Published: the owl's expression in the phone widget depends on whether you did your lesson. He has a state, not just a pose.
- **Slopes.** Published: the maker's complaint was numbers "buried amidst graphs and maps". His rule was to choose what matters.
- **Niehues and Berann.** Published: both bent terrain so people could read it. Berann widened valleys and turned mountains. Niehues arranges runs as a skier would meet them.

---

## 05. Current Awwwards judging criteria

From [Awwwards' evaluation page](https://awwwards.com/about-evaluation), read December 30, 2026.

| Criterion | Weight |
|---|---|
| Design | 40% |
| Usability | 30% |
| Creativity | 20% |
| Content | 10% |

- At least 18 jurors score each site. The three scores furthest from the average are dropped.
- 6.5 or more earns an Honorable Mention. The highest scores win Site of the Day.
- Site of the Day winners go to a developer jury. Above 7 earns the Developer Award.
- Monthly winners are nominated for Site of the Year automatically.
- Developer scores cover semantics and SEO, animation, accessibility, performance, responsive design, and markup. The detailed guideline is a document I could not open, so I have no weights for these.

### What winners actually scored

| Site | Design | **Usability** | Creativity | Content | | Animation | **Accessibility** | Semantics |
|---|---|---|---|---|---|---|---|---|
| Lando Norris | 8.12 | **7.90** | 8.71 | 8.18 | | 8.60 | **7.00** | 7.40 |
| Messenger | 8.04 | **7.46** | 8.23 | 8.15 | | 9.00 | **7.60** | 7.60 |
| Igloo Inc | 8.05 | **7.50** | 8.31 | 7.91 | | 9.60 | **6.60** | 6.60 |
| Persepolis | 8.11 | **7.41** | 8.36 | 8.23 | | 9.60 | **7.40** | 8.20 |

**Usability was the lowest jury score for all four.** It is worth 30%. Four sites are a small sample, but the pattern is the opening for us. We do not have to be less useful to win. We can win by being the beautiful one that works.

### Where we can score

- **Design.** One drawing system, used everywhere, that could not belong to anyone else.
- **Usability.** Data on arrival. No gate. Works by thumb, keyboard and screen reader.
- **Creativity.** A mountain that turns into its own score.
- **Content.** An original record that exists nowhere else I found.
- **Developer.** Fast, semantic, no framework, readable source, a published regression test. Animation is where winners lead. Ours must be few and excellent.

I would not design for the jury. A Site of the Year is also a matter of taste, timing and competition, and nobody can promise one.

---

## 06. Principles of exceptional digital experiences

| | What the best references do | For us |
|---|---|---|
| **A. Art direction** | One hand draws everything, down to the loader | One line quality for terrain, lifts, charts and marks |
| **B. Hierarchy** | One object owns the screen. The rest goes to the edges | Mountain first, one number second |
| **C. Type and scale** | Few sizes, far apart | Very large score, plain readable text, little between |
| **D. Composition** | Space around the subject is deliberate | The sky is the empty space. Keep it empty |
| **E. Depth** | Pale distance and few tones | Line weight and haze, not blur and shadow |
| **F. Choreography** | Things change into other things | Lifts become bars. Nothing merely fades in |
| **G. Feedback** | The object itself responds | The line you touch reacts first, the panel follows |
| **H. Scroll** | Ordinary scrolling feels best. Captured scrolling frustrates | Never take over scrolling |
| **I. State changes** | You can follow each part from old to new | Published research found animated transitions can improve how people read chart changes |
| **J. Navigation** | Few words, always there | Mountain, Season, Math |
| **K. Disclosure** | The same picture gains detail | Shape, then scale, then values |
| **L. Mobile** | Controls low, subject high | Section 12 |
| **M. Loading** | earth, Show Your Stripes and Mechanical Watch showed content in my first capture. Most of the award winners showed a loader, a gate or an empty screen | The mountain is drawn from the first response. No loading act |
| **N. Sound** | Off by default, easy to find | None. A brewery and a chairlift are the wrong places |
| **O. Accessibility** | Weakest measured area among winners | Treat it as a place to lead |
| **P. Performance** | Restraint beats optimization | A small vector mountain |
| **Q. Emotion** | Comes from recognition | "I was there that day" |
| **R. Recognition** | One rule, never broken | The lift line |
| **S. Return** | Something is new, and you can see what | One entry a day |
| **T. Sharing** | A picture that says something about the sender | "Told you about Northwest" |
| **U. Craft** | Care where nobody asked | Tab icon, print, link previews, the empty first day of next season |

### After the fourth visit

| Still welcome | Annoying |
|---|---|
| Instant data | Any gate, countdown or start button |
| A fast transformation you caused | An opening animation you did not |
| A new day drawn once | The same reveal every time |
| Quiet touch feedback | Scroll capture |
| Larry with something new to say | Larry repeating himself |

**Rule:** the first screen is complete and readable with no animation at all. A return visitor can act at once. Any motion can be interrupted.

---

## 07. Opportunities unique to The Lift Ledger

1. **Memory.** Live status is available elsewhere. The history of it is not, as far as I found.
2. **A metric with a body.** Our weighting is height. Few scores can be shown as a physical thing. Ours can.
3. **The other half of the name.** We have talked about the mountain and ignored the ledger: ruled lines, daily entries, a margin, a keeper, a closing balance. It is the most distinctive thing in the brand and the current site barely uses it.
4. **Suspense.** Northwest and Summit have not opened yet. One day they will. That is a real event with a real audience.
5. **A small place.** Built for one mountain, it can care about details no resort platform would.
6. **An ending.** A season closes. Most data sites never get to finish.

---

## 08. Mountain art direction research

### What we measured first

**From the north, the phone view cannot work as we described it in Step 2.** We said the mountain should fill most of the first screen. The lifts spread wide and shallow. No amount of design makes that shape tall.

The table fits all nine lifts into 358 px, which is a 390 px phone with margins.

| Seen from | Camera angle | Height the lifts fill | Closest two lifts, middle to middle |
|---|---|---|---|
| North, as today | 21° | 150 px | 11 px |
| North, higher | 40° | 181 px | 14 px |
| Northwest | 40° | 390 px | 24 px |
| **Bend's direction, 74° east of north** | 21° | about 249 px | 28 px |
| **Bend's direction** | 40° | about 324 px | 27 px |

Pine Marten and Red Chair are the tightest pair almost everywhere. No view gives every lift a comfortable 44 px target. **A list or strip of lifts is required on phones, whatever the picture.**

All nine lifts are visible from Bend's direction at 30° and above. At 21°, about 93% of Northwest is.

*Method: public elevation data, terminals read back from the current map, straight lines between them, 1.5 times vertical exaggeration as today, angles rounded to 75° for the Bend rows. Good enough to choose a direction. Not a final camera. This is a raised view from Bend's direction, not what you see from downtown.*

### Approaches

**1. The ruled mountain.** Horizontal ledger lines cross the page and rise wherever the real ground rises. The mountain appears out of the ruling. Lines thicken in shade and thin in light, like an engraving on a banknote. Flat tones sit beneath for snow, forest and sky. Lifts are the only bold strokes.

- It is the name of the product as a drawing.
- It is accurate, because every line is a real slice of elevation.
- It is sharp at any size, and a phone can have its own viewpoint from the same data.
- I measured the data: 90 lines is about 16 KB compressed, 140 is about 24 KB. Today's phone picture is 83 KB.
- Risk: stacked lines recall a famous 1979 album cover. Real terrain, tone underneath and varied line weight must take it well away from that.
- Risk: lines can turn cold and technical, or fight the lifts. If the lifts are not the first thing you see, it has failed.

**2. Layered relief render.** Today's picture, separated into sky, ridge, snow, forest and foreground.

- Proven, accurate, already loved. We own the tools.
- Risk: beautiful and slightly familiar. It resembles good resort software more than it resembles us. Heavier to load, and softer when enlarged.

**3. Flat poster planes.** Large flat shapes in brand colors, traced from elevation. The language of old ski posters and of Larry.

- Warm, fast, matches the mascot best.
- Risk: poster mountains are common. Steep simplification can move the ground out from under accurate lifts. Needs an illustrator.

**4. Hand-painted panorama.** The Niehues and Berann tradition.

- The most loved form of ski map. One published account puts the painting alone at up to about three weeks.
- Risk: it looks like a trail map, so it looks like the resort. Painters bend terrain, so lift positions must be bent to match. A phone needs a second painting.

**5. Contour map.** Seen from above.

- Clear, fast, best separation of lifts.
- Risk: nobody falls in love with it, and PeakVisor already does it well.

**6. WebGL terrain.** A real 3D mountain with a moving camera.

- Impressive for a minute. Light and angle can change freely.
- Risk: weight, battery, a second version for reduced motion and older phones, labels that drift, more to maintain alone. Several of our award references use it superbly, with specialist studios. Ours would be compared with theirs. It also hides lifts behind ridges as it turns.

**7. Isometric model.** A tabletop mountain.

- Charming. Suits a game.
- Risk: loses the real silhouette, which is the thing locals recognize.

**Effects, considered separately.** Pale distance: yes. Slow change of light from day to evening: possible later. Snowfall: no. It suggests weather we do not report and moves beside data. Parallax: no. Moving chairs: only during replay, only on lifts recorded open.

### Practical comparison

| | Accuracy | Shows data | Phone | Load | Battery | Build | Upkeep | New artwork | Uses our assets |
|---|---|---|---|---|---|---|---|---|---|
| **Ruled mountain** | Exact | Strong if lines stay quiet | Own viewpoint | Very light | Very low | Medium | Low | Small: tones, tuning | Elevation, lifts, forest |
| Poster planes | Good | Strong | Own version | Very light | Very low | Medium | Low | Yes, illustrator | Elevation as a guide |
| Layered relief | Exact | Good | Own render | Medium | Low | Low | Low | No | All of it |
| Contour map | Exact | Strong | Good | Very light | Very low | Low | Low | No | Elevation, lifts |
| Painted panorama | Bent on purpose | Good | Second painting | Medium | Low | Medium | High if lifts change | Yes, major | Reference only |
| WebGL terrain | Exact | Weak on far side | Demanding | Heavy | High | High | High | Yes, textures | Elevation, too coarse up close |
| Isometric | Loose | Medium | Medium | Medium | Medium | High | Medium | Yes, major | Little |

Accessibility is the same answer for all: the picture is decoration for a real list of lifts beside it.

### Ranking

Scores are my judgment, 1 to 5, equally weighted.

| Rank | Option | Original | Useful | Brand fit | Emotion | Mobile | Feasible | Fast | Lasting | Total |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **The ruled mountain** | 5 | 4 | 5 | 4 | 5 | 4 | 5 | 5 | 37 |
| 2 | Flat poster planes | 3 | 4 | 5 | 4 | 4 | 3 | 5 | 4 | 32 |
| 3 | Layered relief render | 3 | 4 | 4 | 4 | 3 | 5 | 3 | 4 | 30 |
| 4 | Contour map | 2 | 4 | 3 | 2 | 4 | 5 | 5 | 3 | 28 |
| 5 | Hand-painted panorama | 3 | 4 | 3 | 5 | 2 | 2 | 3 | 4 | 26 |
| 6 | WebGL terrain | 3 | 3 | 2 | 4 | 2 | 2 | 1 | 2 | 19 |
| 7 | Isometric model | 3 | 2 | 3 | 3 | 2 | 2 | 2 | 2 | 19 |

**Why this order.** The ruled mountain wins on originality and brand fit without giving up speed or accuracy, which is rare. The layered relief is the safest and the best fallback, because it exists and people like it. Poster planes would suit Larry best and deserve a real try. WebGL loses on purpose: for a page people open every evening on a phone, its cost arrives daily and its delight arrives once.

**Recommendation.** Lead with the ruled mountain. Keep the layered relief as the fallback. Let poster planes inform the tones under the lines. All three come from the same elevation data, so testing them wastes little.

**It earns its place only if** a local names the mountain in two seconds with the logo covered, and a stranger sees the lifts before the lines.

---

## 09. Signature interaction research

### Challenging our own idea

Step 2 proposed that the season controls the mountain. I still want it. It is not enough by itself.

- **It is not original.** Electricity Maps and Timelapse both drive a map with time.
- **Often, little changes.** Measured: on 7 of the 17 steps from one day to the next, the same lifts ran. Only the amount differed.
- **It hides patterns.** Dragging shows one day at a time. "Is Northwest ever open?" needs every day at once.
- **It gets harder with success.** At 180 days, each day is 2 px wide on a phone.
- **It does not explain the score.** Our biggest risk is untouched.

### Six candidates

**1. Stand the lifts up.** Tap the score. The nine lifts leave the mountain, stand side by side at true height, and their open parts settle to the bottom. What is lit, out of all that height, is the score. Tap again and they go home. *It explains the number, compares the lifts and shows weighting, in about a second.*

**2. Follow one lift.** Choose Northwest. The other eight go quiet. Its whole season appears. *This settles the bar argument.*

**3. The 5 PM entry.** The first time you open the site after a new day is published, that day is written into the season once. After that it is simply there. *This is the reason to come back.*

**4. The season moves the mountain.** Drag, tap or step through days. The mountain follows, and one line says what changed.

**5. Guess first.** "How often has Outback run?" Set your guess, then see. Published research found that predicting first improved recall and comprehension. *Excellent for sharing, thin as a daily habit.*

**6. Replay a day.** Watch 9 to 4 pass in about 15 seconds. *Good on busy days. On 4 of 18 days nothing changed at all.*

### Ranking

Scores are my judgment, 1 to 5, equally weighted.

| Rank | Option | Original | Useful | Brand fit | Emotion | Mobile | Feasible | Fast | Lasting | Total |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Stand the lifts up** | 5 | 5 | 5 | 4 | 5 | 4 | 5 | 5 | 38 |
| 2 | **Follow one lift** | 3 | 5 | 4 | 4 | 5 | 5 | 5 | 5 | 36 |
| 3 | **The 5 PM entry** | 4 | 4 | 5 | 4 | 5 | 4 | 5 | 5 | 36 |
| 4 | **The season moves the mountain** | 3 | 5 | 5 | 4 | 4 | 5 | 4 | 5 | 35 |
| 5 | Guess first | 3 | 3 | 4 | 5 | 5 | 4 | 5 | 2 | 31 |
| 6 | Replay a day | 3 | 3 | 4 | 4 | 4 | 4 | 3 | 3 | 28 |

**Why this order.** The top four are not rivals. They are one system. The lift line stands up, gets followed, gets written and gets moved. Replay ranks last because its value depends on the day. That is a reason to offer it only when there is something to see, not a reason to drop it.

### Recommendation

**Signature: stand the lifts up.** The season remains the main control. The two share one set of lines, so moving from place to day to season never changes the subject.

Rules for it:

- It starts only when someone asks. A phone needs one tap.
- It takes about a second and can be reversed at any point.
- Each lift stays traceable all the way across.
- Upright, order within the day is given up so the open parts can be added. The mountain keeps the true order. Say which one you are looking at.
- With reduced motion, it switches without travel.
- Heights are true vertical. Never adjust them to look better.

---

## 10. Timeline and season visualization

### Build each day from its lifts

Step 2 proposed one plain bar per day. Better: **each day is a column made of the lifts that ran.** Each lift adds its weight times the share of the day it was open. The total height is the Daily Lift Score. Nothing is approximated.

Three real days show why this matters:

| Day | Lifts that ran | Daily Lift Score | What the column shows |
|---|---|---|---|
| December 22 | 6 of 9 | 56.0% | Tall. The lifts that ran, ran most of the day |
| December 24 | 6 of 9 | 21.6% | Short. Same count, far less time open |
| December 27 | 7 of 9 | 67.4% | Seven lifts open all day. The two missing are Northwest and Summit, nearly a third of the total height |

December 22 and 24 have the same count and very different days. No sentence explains the score as well as those two columns side by side.

Rules:

- Zero at the bottom, 100% marked at the top. Always.
- Date order. No smoothing, no gaps closed up, no stretching to fit.
- Same lift order in every column, so a lift can be followed across the season.
- Green for open time only. Separate lifts with fine lines, not nine colors.
- The space above a column stays empty. Do not label it as lost, missed or owed.
- If the mountain does not open on a date, that date is absent from the score. Show it as a closed date, not a zero.
- Following one lift drops it to the baseline so its heights can be compared fairly.

### As it grows

| Recorded | On a 358 px strip | What it feels like | What changes |
|---|---|---|---|
| **1 day** | One column | A first entry on an empty page | Show the whole empty season. Say the average starts with one day |
| **18 days** | 20 px each | Individual days | Tap any day |
| **60 days** | 6 px each | A shape | Drag, with step buttons. Months appear |
| **120 days** | 3 px each | Terrain | Month jumps matter |
| **180 days** | 2 px each | A portrait of a winter | Drag for the area, step for the day, or open the month |
| **Several seasons** | One strip each | A shelf of winters | Same scale, lined up by date. Compare only up to the same date |

Draw the whole winter from the first day, month by month. Do not print a closing date until the resort has posted one. The empty part is the invitation.

### How people move through it

| Need | Answer |
|---|---|
| See the season | It is always on the first screen |
| Find a day | Drag near it, or open a plain calendar list |
| Move one day | Previous and next, always visible, also arrow keys |
| Jump months | Month names under the strip |
| Compare a day with the season | The season average as one line across the columns |
| Explore a lift | Choose it. The season redraws as that lift |
| Replay a day | Offered only on days with enough recorded change |
| Return to latest | One control, present whenever you have left it |
| Share | Section 19 |

Dragging is never the only way. WCAG 2.2 requires a single-tap alternative, and older hands and cold hands need one.

### Is it a fingerprint?

Yes, if we never bend it. It will look like a broken ridge, because winters are like that. Show Your Stripes became a symbol by applying one rule and leaving it alone.

---

## 11. Larry's role in the experience

### The job

**Larry keeps the ledger.** He is the reason there is one. So he belongs where a keeper works: in the margin, beside the newest entry.

That is different from a section about Larry, and different from a sticker at the bottom.

### What the references teach

- **FiveThirtyEight's fox** stood in the margin and helped people read hard charts. Role: guide.
- **Duolingo's owl** changes with the facts of your day. Role: state.
- **Don't Board Me's dog** needs no biography. Role: presence.

Larry can be all three, quietly.

### Margin notes

One short line about the selected day, only when a tested fact is true.

| Fact in the data | On which days so far |
|---|---|
| A lift opened for the first time | December 12, 15, 17, 19, 21 |
| A new highest Daily Lift Score | December 17, 19, 20, 21, 22, 25, 27 |
| A new lowest Daily Lift Score | December 14 |

That is 10 of 18 days. **On the other 8 he says nothing.** He gets rarer as records get harder to beat. That restraint is what will make people look for him.

- Facts come from `score()`. Lines are written and approved in advance. Nothing is generated on the day.
- Joke after the fact, one turn, never about a closure. A new low gets the fact and no joke.
- No humor near missing data, errors, corrections or safety.
- He never implies he saw it happen. He keeps records.

### Where he appears

| Moment | Larry |
|---|---|
| First visit | Beside the first entry. One line. No biography |
| A first opening, such as Northwest | His biggest moment of the year |
| Math page | A plain guide, one small remark |
| No open days yet | Waiting, content |
| A lift that has not opened | Not there. The fact is enough |
| Loading | Not there. The guide says he is never a loading animation |
| Error or missing data | Not there |
| Wrong address | Map Larry, with a clear way home |
| Shared picture | Small, with his line, when the day has one |
| End of season | Closes the book |

### Can he live on the mountain?

Not among the lifts. His guide forbids covering charts, legends and controls, and our mountain is a chart. It also sets a floor of 160 px for the full figure and 64 px for his head. A tiny Larry on a ridge would break both.

He can stand **at the edge of it**, on the margin line where the page meets the mountain, in space reserved for him.

### First visit and fiftieth

- **First:** you see who keeps this. That is enough.
- **Tenth:** you notice he is not always there.
- **Fiftieth:** he appears, and you know something happened.

### Artwork worth commissioning, in order

1. **Larry writing in the ledger**, on dark ground with his approved outline, able to blink and move his pencil.
2. **Larry looking up**, for a first opening or record day.
3. **Map Larry**, already specified in his guide.
4. **Larry closing the book**, for the end of the season.

Investigative Larry stays out until his artwork is corrected.

Worth knowing: the resort was selling a stuffed toy called Marty when I looked. Larry should never be mistaken for a resort character. His independence is part of the joke.

---

## 12. Mobile-first creative strategy

### The first screen

What must be there: where this is, which day, how that day scored, how the season stands, the mountain, a way to change the day.

What can wait: rankings, comments, math, sources in full, Larry's story.

Arithmetic, not a layout:

| | 375x667 | 390x844 | 430x932 |
|---|---|---|---|
| Height left after browser bars, assumed | about 550 | about 700 | about 780 |
| Name and date | 50 | 55 | 55 |
| Scores | 90 | 110 | 120 |
| Mountain, from Bend's direction | 240 | 325 | 360 |
| Season | 100 | 120 | 135 |
| Navigation | 56 | 60 | 60 |
| **Used** | **536** | **670** | **730** |

It fits, just, at the smallest size, and only with the lower camera angle. The sky has to sit behind the name and scores, not in a band of its own. It does not fit from the north without wasting half the picture area. If a concept fails at 375 px, the concept fails.

### Principles

- **Subject high, controls low.** Look at the top half, work in the bottom half.
- **Two ways to pick a lift.** The line, and a list with full-size targets.
- **One panel at a time.** Research on bottom sheets is clear: visible close button, Back closes it, never stack two, keep the map usable behind it, short content only.
- **Teach drag by showing its edge.** The strip visibly continues. No tutorial, no pulsing hand.
- **Feedback at the finger.** The date and score follow the thumb and sit above it, not under it.
- **Browser bars move.** Nothing important sits against the bottom edge.
- **Landscape** gets the wide view from the north, with controls at the side.
- **Reduced motion** gets every state and no travel.

### Real conditions

| Situation | What it demands |
|---|---|
| Parking lot, bright sun | Large type, strong contrast, no pale text on color |
| Brewery | One lift in two taps. A screen that can be turned toward a friend |
| Chairlift, one glove | Big targets. Nothing that needs precision |
| Weak signal | Season score and mountain in the first response. Days fill in |
| From Instagram | Works inside its built-in browser. No gate, no pop-up |

**Dark or light?** Status colors on paper are weak: green 2.4 to 1, coral 2.7 to 1, gold 1.4 to 1. On midnight they are 6.5, 5.6 and 10.7. The mountain stays midnight. Published research favors dark text on light for reading, most of all at small sizes. So: **midnight for looking, paper for reading.** No small text on midnight.

---

## 13. Data visualization and trust

FiveThirtyEight learned that people read a probability as a vote share, whatever the caption said. They changed the picture, not the caption. "37.4%" has the same problem. People will read it as "37.4% of lifts".

### Showing each idea

| Idea | How to make it unmistakable |
|---|---|
| **Season Lift Score** | Largest number. Drawn as the average line across the season |
| **Daily Lift Score** | Always with its date. It is the height of that day's column |
| **Days Open** | A count of columns, not a rival number |
| **Lifts that ran** | A count in words, "7 of 9 lifts ran". Never a percentage |
| **Did not run that day** | An unlit line |
| **Has not opened this season** | A different unlit line, plus the words |
| **Partial day** | A line lit in parts, in order |
| **On hold** | Gold and its symbol. Not open |
| **Expected** | Lavender and its symbol. This is our "delay". No separate category exists in the data |
| **No Data** | A pattern and the words. Never blank |
| **History, not live** | A full date and past tense everywhere. A link to the official report for today |

### Explaining the weight

Do not explain it first. Show Northwest standing beside Rainbow: 2,365 ft next to 597 ft. Then say one sentence: **"Taller lifts count for more."** The math page lets people check a real day, lift by lift.

### Observed and carried

- A replay marks the moments we checked. Between them the status is held and looks held.
- Words: "first recorded open at 10:15 AM". Not "opened at 10:15 AM".
- One plain line near any time display: checked every 15 minutes, last status carried forward.

### Neutrality

- **Red overstates.** Two of the three tallest lifts have not opened. Drawn in coral, they make the season look like an accusation. I recommend that the overview show time a lift did not run as *unlit*, with coral kept for the detailed day view and the key. Darkness is a fact. Red is an opinion. This changes no data. It is a decision for Alex.
- Never "should have", "lost", "missed" or "failed" about a lift.
- A lift that has not opened is stated once and left alone.
- Celebrate openings. Do not celebrate closures.
- Read everything from `score()`, so nothing unpublished appears.

---

## 14. Visual hierarchy principles

1. The mountain.
2. The selected day's score, or the season's when nothing is selected. One big number at a time.
3. The season.
4. What changed, in one line.
5. Everything else, when asked.

- Only lifts are bold. Terrain lines never compete.
- Only open time glows.
- Selecting one thing quiets the rest. Add nothing.
- No boxes around data that a line or space can separate.
- If two things are the same size, one is wrong.

## 15. Typography principles

- **Lato, pushed further.** Black Italic for a few very large words. Black for numbers. Regular for reading.
- A wide jump between the largest and the next size. Fewer sizes in total.
- Numbers use fixed-width figures so they do not jitter while dragging. Test the approved files for this.
- 16 px or more for reading. 13 px is the floor, for labels only.
- Lift names always in words, never codes.
- Type sits on the ruling, as writing sits in a ledger.
- Test early whether Lato has enough character at large sizes. If it does not, bring Alex evidence. Do not swap it quietly.

## 16. Motion and interaction principles

- Motion shows where something went. If it only announces arrival, cut it.
- The person starts it. The person can stop it.
- Feedback within a tenth of a second. Transformations around a second. Replay about 15.
- Dragging follows the finger exactly. No lag for style.
- The mountain never moves by itself.
- A new day is written once per visitor, briefly, then stays still.
- Nothing loops beside data.
- Scrolling belongs to the reader.
- The browser can now do most of this alone. Scroll-linked animation reached all major browsers in October 2026, and view transitions work in current versions of all of them. Older ones get instant changes.

## 17. Performance and accessibility principles

**Performance**

- Mountain, date and season score arrive first. Nothing waits for decoration.
- Vector terrain, a few flat tones, one small drawing layer only while replaying.
- Step 2 budgets stand: largest paint under 2.5 s, first load under 500 KB, blocking under 200 ms, on the same slow phone test.
- Vanilla HTML, CSS and JavaScript stands. Nothing in the research argues against it, and the recommended mountain makes the case stronger.
- No third-party widgets.

**Accessibility**

- The mountain is a picture with a real list of nine lifts beside it. Both do the same things.
- One labeled slider for the season, plus previous, next and a list of days.
- Every drag has a tap. Every color has a word, symbol or pattern.
- A changed day is announced once, in a sentence.
- Targets of 44 px for anything important.
- Standing the lifts up is also a table.
- Tested with a screen reader, a keyboard and 200% text, not only with automated tools.

## 18. Brand personality and editorial principles

**Character:** a careful record kept by someone with an odd hobby.

- The page is serious. The margin is dry.
- Fact, then at most one small turn, then stop.
- Prefer a number and a date to an adjective.
- Fewer words than feels comfortable. The homepage budget is 115 words of explanation or fewer.
- Ledger words are welcome when natural: entry, margin, page, close the book. Do not make a theme park of it.
- Nothing sounds like marketing, and nothing sounds like a complaint.
- Test for every line: would it feel fair to someone who works at the mountain?

## 19. Sharing and return-visit opportunities

### Sharing

People share to win an argument or to say they were there. Two things to share, then:

- **A lift.** "Northwest. Hasn't opened yet this season." Or its season so far.
- **A day.** The mountain that day, its score, its date.

**We may not need the nightly job.** Step 2 said pictures of each day required changing it. Phones can share an image that the page itself draws in the browser, through the phone's normal share sheet. The visitor gets a proper picture with a date, a source and the link. Where sharing is not supported, including some in-app browsers, offer the image to save.

The remaining gap is the automatic preview of a pasted link, which would still be the general one. That does need generated pages later.

Every shared picture carries its date, "independent", and the address.

### Returning

| Hook | Why it works |
|---|---|
| One new entry at 5 PM | A small daily event with an end |
| "Since you were last here" | Kept in the visitor's own browser. For example: "3 new days since your last visit." No account, nothing sent anywhere |
| First openings | Northwest and Summit are still to come |
| The season filling in | The empty part is visible |
| Larry, sometimes | Unpredictable, but never random |
| The closing of the book | A finished season to keep |

No streaks, badges or notifications. This is a ledger, not a habit app.

## 20. What to avoid

| Avoid | Why, or the exception |
|---|---|
| Dashboard look | Tiles, sidebars, tabs of metrics. We are leaving this |
| Rounded cards | A panel over the mountain is fine. A page of boxes is not |
| Repeated section layout | Heading, sentence, card, repeat is the current site's main weakness |
| Decorative topographic lines | Observed on an award winner. Ours must be the real mountain or not exist |
| Gradients | Sky and distance only |
| Glass effects | Blurred panels hide the mountain and slow phones |
| Generic AI look | Violet glow, floating shapes, vague slogans. Our colors make this a real danger, so stay flat and inky |
| Captured or forced scrolling | No exception |
| Gates and introductions | No exception. "Bounce a ball" is funny once |
| Mandatory loading animation | No exception |
| 3D for its own sake | Exception only if a chosen concept truly depends on a moving camera |
| Custom cursors | No use on phones |
| Tiny type | Common among the winners. We can beat them here |
| Hidden navigation | Three words can always be shown |
| Hover-only information | Hover may preview. Tap must work |
| Long explanation | One sentence, then the math page |
| Too much Larry | One per screen. Silent on ordinary days |
| Snowfall and weather effects | They suggest facts we do not report |
| Autoplay | It takes control and can look live |
| Red as the main color of the season | See section 13 |
| Real sounds of chairlifts | Tempting. No |
| Counting-up numbers | They show false values on the way |

---

## 21. Recommended creative direction

### The ruled mountain

**In a sentence:** a ledger whose lines rise into Mt. Bachelor, where each lift is a day's entry and the entries add up to a winter.

**Look.** Midnight, fine ruled lines, a few flat tones, large Lato. Lifts are the brightest thing on the page.

**Behavior.** Touch the season and the mountain answers. Touch the score and the lifts stand up. Touch a lift and it tells its whole winter.

**Structure.** Mountain and season together. Math on its own page, on paper.

**Voice.** Plain, dated, a little dry in the margin.

### Twelve questions

**1. What makes it unlike any other ski website?** It remembers. Others sell tomorrow or report now.

**2. Unlike any other data website?** The chart and the place are the same object.

**3. What is remembered five minutes later?** The lifts standing up and turning into the score.

**4. What gets sent to a friend?** One lift's record, in the middle of an argument.

**5. Why return at 5 PM?** To see today written in, and whether it was the day Northwest opened.

**6. What makes a designer stop?** A mountain made from ruled lines and real elevation, in a few kilobytes, with no framework, and a transformation that turns out to be the formula.

**7. What becomes unmistakably ours?** Stand the lifts up.

**8. Why is it worth more in April?** The shape of a whole winter exists only at the end. Nobody can go back and record it.

**9. What remains after the novelty?** The fastest honest answer to "how often does that lift run?"

**10. The biggest risk worth taking?** Replacing the realistic mountain, which people like, with a drawing. If it works, the site looks like nothing else. If it does not, we have the fallback.

**11. The biggest mistake available?** Building a spectacular opening. It wins a day and loses the winter.

**12. Only three things, done perfectly?**
1. The mountain on a phone.
2. Standing the lifts up.
3. One lift's season, in two taps, with a link.

### Manifesto

**The Lift Ledger is a record, and it should feel like one.**

It looks like ink on a ruled page that happens to be a mountain.

It opens with the facts already there. It never asks anyone to wait, bounce, scroll or watch.

One line means one lift, everywhere, always.

The light is only ever time a lift was recorded open. We do not color in the rest.

It moves when touched, and it moves for a reason.

It says when it looked, and what it cannot know.

It keeps its voice down. When Larry speaks, something happened.

It is fair to the people who run the lifts and useful to the people who ride them.

It gets better every evening at five, and it is finished only when the snow is.

---

## 22. Outstanding creative decisions

**For Alex, before Step 4**

1. **The view on phones.** May the phone show the mountain from Bend's direction while desktop keeps the north? It makes the lifts about twice as tall. The cost is two views of one mountain. Which one do locals carry in their heads? *I recommend yes, and testing it with a few people who ski there.*
2. **Closed lifts in the overview.** May they be unlit instead of coral, with coral kept for the detailed day and the key? *I recommend yes.*

**Can wait**

3. Which Larry artwork to commission. After a concept is chosen.
4. Summit elevation. Deferred, as decided.
5. Preview pictures for pasted links. After launch.

**For the concepts to settle**

- Whether terrain lines stay quiet enough behind nine lifts on a small screen
- Whether Lato carries very large sizes
- How the season reads at 180 days
- Whether standing the lifts up is discovered without instruction

**What Step 3 changes from Step 2**

| Step 2 said | Now |
|---|---|
| The mountain should fill most of the first phone screen | It takes a little under half. From the north the lifts are too shallow to fill more |
| The season as the control is the signature | It is the main control. Standing the lifts up is the signature |
| One plain bar per day | A column built from that day's lifts |
| Separate history strips for nine lifts | The season redraws itself as one lift |
| A picture for each day needs the nightly job | The visitor's phone can draw it. Only pasted-link previews need the job |
| Layered image as the lead approach | Ruled vector mountain first, layered image as fallback |
| Replay is a strong second act | Offer it only on days with enough change |
| Larry in small moments | Larry has one job and a place to do it |

---

## 23. Source links and references

**Awards**
- [Sites of the Year](https://www.awwwards.com/websites/sites_of_the_year/), [evaluation system](https://awwwards.com/about-evaluation), [annual awards](https://www.awwwards.com/annual-awards/about), [Developer Award](https://awwwards.com/developer-award)
- Scores: [Lando Norris](https://www.awwwards.com/sites/lando-norris), [Messenger](https://www.awwwards.com/sites/messenger), [Igloo Inc](https://www.awwwards.com/sites/igloo-inc), [Persepolis Reimagined](https://www.awwwards.com/sites/persepolis-reimagined)

**Case studies and accounts**
- [Igloo Inc](https://awwwards.com/igloo-inc-case-study.html), [Persepolis Reimagined](https://awwwards.com/case-study-getty-persepolis-reimagined.html), [Expedition Baikal](https://www.buildinamsterdam.com/case/expedition-baikal)
- [Behind the design: Slopes](https://developer.apple.com/news/?id=wq48r7mj)
- [Wordle's maker on its success](https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)
- [Duolingo's widget](https://blog.duolingo.com/widget-feature)
- [How a climate graphic spread](https://www.designweek.co.uk/issues/23-29-september-2019/climate-change-graphic)

**Mountains and maps**
- [Berann's panoramas, Tom Patterson](https://www.shadedrelief.com/berann/index.html), [National Geographic on Berann](https://www.nationalgeographic.com/news/2018/06/berann-national-parks-illustration-maps-culture/)
- [Why ski trail maps look the same](https://www.fastcompany.com/90293656/why-every-ski-trail-map-looks-the-same), [Flattening mountains](https://99percentinvisible.org/article/flattening-mountains-the-complex-creative-art-of-ski-area-cartography/)
- [National Park Service 3D mapping techniques](https://carto.geogr.msu.ru/cmc/publications/papers/cartographica/carto_38-1_10_nationalpark.pdf)
- Finer elevation, if ever needed: [2009 to 2011 Deschutes lidar, 3 ft](https://www.fisheries.noaa.gov/inport/item/49444/printable-form). Its stated box includes the mountain. Exact coverage is not confirmed.

**Understanding and trust**
- [FiveThirtyEight on uncertainty, Nieman Lab](https://www.niemanlab.org/2020/07/this-is-how-fivethirtyeight-is-trying-to-build-the-right-amount-of-uncertainty-into-its-2020-election-data-analysis/), [Election forecasts and the fox, Gelman and others](https://sites.stat.columbia.edu/gelman/research/unpublished/forecast_incentives3.pdf)
- [Animated transitions in statistical graphics, Heer and Robertson](https://idl.uw.edu/papers/animated-transitions)
- [Predicting data improves recall, Kim and others](https://idl.uw.edu/papers/explaining-the-gap)

**Mobile, access and browsers**
- [Bottom sheets](https://www.nngroup.com/articles/bottom-sheet/), [overlay dismissal](https://www.nngroup.com/articles/accidental-overlay-dismissal/), [dark mode](https://www.nngroup.com/articles/dark-mode/)
- [WCAG 2.2 dragging movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements)
- [Scroll animation support](https://infoq.com/news/2026/12/firefox-159-scroll-animations), [view transitions support](https://caniuse.com/view-transitions), [sharing files from a page](https://web.dev/patterns/files/share-files)

**Our own measurements**
- Scores, contributions and record days: the scoring block in `app.js`, run on the snapshot at `c29d3e0`
- Views and line sizes: elevation tiles on the `mapdata` branch and `assets/mountain.json`
- [The audit](WEBSITE_REDESIGN_AUDIT.md), [current product logic](CURRENT_PRODUCT_LOGIC.md)
