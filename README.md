# Bozo Lay Tracker

A mobile-friendly tracker for five friends who each contribute one pick to a weekend parlay.

[Open the live tracker](https://tennesseekaplan.github.io/BonkHeadProjects/)

## Use the tracker

1. Enter your pick next to your name and tap **Save**. The weekend header shows who is putting in the Lay and the Saturday noon Eastern deadline.
2. To clear a saved pick, empty the field and tap **Clear** or leave the field. The count updates when the change saves.
3. After all five picks are in, use the red **BOZO** buttons to mark anyone whose pick broke the parlay. You can mark more than one person.
4. Once at least one BOZO is marked, tap **Finalize week**. The tracker archives the picks and BOZO marks in **History** and opens the next weekend.

The live link uses an honor system. Anyone with the link can edit open-week picks and finalize the weekend. Use the header’s **Test mode** to practice. Test picks and history stay in your browser.

## Work on the tracker

Use Node.js 24 to match the deployment workflow.

```sh
npm ci
npm run dev
npm run build -- --base=./
```

The development server opens in live mode. Switch to **Test mode** before entering sample picks.

| Path | What it contains |
| --- | --- |
| [src/main.jsx](src/main.jsx) | React and Blueprint screens for picks, turns, BOZO marks, and History |
| [src/tracker-api.js](src/tracker-api.js) | Requests to the BonkHeads Supabase Data API |
| [src/test-tracker.js](src/test-tracker.js) | Browser-only storage and weekend flow for Test mode |
| [supabase/migrations](supabase/migrations/) | Tracked changes to the existing database schema |
| [.github/workflows/pages.yml](.github/workflows/pages.yml) | GitHub Pages build and deployment |

Read [Deployment](DEPLOY.md) for hosting and release checks, [Maintainer handoff](HANDOFF.md) for data behavior and troubleshooting, and the [Changelog](CHANGELOG.md) for shipped features.
