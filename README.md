# Bozo Lay Tracker

Bozo Lay Tracker is a mobile-friendly app for five friends who each contribute one pick to a weekend parlay.

[Open the live tracker](https://tennesseekaplan.github.io/BonkHeadProjects/)

## Use the tracker

1. Enter your pick next to your name and tap **Save**. The pick deadline is Saturday at noon Eastern.
2. After the games, use the red **BOZO** buttons to mark each person whose pick broke the parlay. The buttons appear once all five picks have been saved. Tap a selected button again to remove the mark.
3. Once at least one BOZO is marked, tap **Finalize week** to save the picks and BOZO marks in **History** and open the following weekend.
4. Last weekend’s BOZO puts in the Lay. If there were multiple BOZOs, the header lists them as alternatives, for example **Jack or Kyle is putting in the Lay**. The tracker uses the saved assignment if there’s no finalized previous weekend with a BOZO.

The live tracker uses an honor system. Anyone with the link can add, edit, or clear open-week picks, mark BOZOs, and finalize the weekend.

## Work on the tracker

Use Node.js 24 to match the deployment workflow. For a local run with browser-only data, start in Test mode:

```sh
npm ci
VITE_TRACKER_TEST_ONLY=1 npm run dev
```

Test mode stores picks and history in the current browser. Try saving and clearing a pick, marking multiple BOZOs, and finalizing the weekend. The next weekend should list the selected BOZOs, and History should show the finalized picks.

Run `npm run build -- --base=./` to verify the GitHub Pages build. Pushes to `main` deploy through GitHub Actions. The live frontend reads and writes shared data through the BonkHeads Supabase Data API.

| Path | What it contains |
| --- | --- |
| [src/main.jsx](src/main.jsx) | React and Blueprint UI, BOZO rules, and assignment display |
| [src/tracker-api.js](src/tracker-api.js) | Supabase Data API requests |
| [src/test-tracker.js](src/test-tracker.js) | Browser-only Test mode |
| [supabase/migrations](supabase/migrations/) | Tracked changes to the existing tracker schema |
| [Pages workflow](.github/workflows/pages.yml) | Build and deploy to GitHub Pages |
