# Number Island

A gamified Primary 1 maths web app. It works on phones and tablets, can be added to the home screen, and works offline after the first visit.

## How it plays

- A sea map with 14 islands, one per topic, in school order
- Short rounds of 6 questions (5 in calm mode), freshly generated each time
- Up to 3 stars per game, and a sticker for finishing every game on an island
- Finishing any one game on an island opens the next one
- No timers and no lost lives. A hint appears after two tries and **Show me** after three

## Islands

| Semester 1 | Semester 2 |
| --- | --- |
| Numbers to 10 | Add and subtract within 100 |
| Add and subtract within 10 | Length in cm |
| Shapes and patterns | Multiplication within 40 |
| Ordinal numbers | Division within 20 |
| Numbers to 20 | Time (to 5 minutes, am and pm) |
| Add and subtract within 20 | Money (cents to $1, dollars to $100) |
| Picture graphs | |
| Numbers to 100 | |

The semester split is a guide; schools order topics differently. Questions are original practice, not official MOE material. Drawing lines with a ruler and copying shapes on grids are better practised on paper.

## Grown-up settings

Child's first name, read-aloud, slow voice, sounds, calm mode, bigger text, open all islands, and erase stars.

## Privacy

No accounts, adverts or tracking. The name, settings and stars stay in the browser on that device, so another device starts fresh.

## Run it

Needs Node 22.12 or later.

```bash
npm install
npm run dev      # local preview
npm test         # checks every question maker
npm run build    # production build in dist/
```

## Change the questions

Edit `src/content/islands.ts`, then run `npm test`.
