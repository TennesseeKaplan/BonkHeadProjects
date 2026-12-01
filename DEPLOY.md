# Deployment

[GitHub Pages](https://tennesseekaplan.github.io/BonkHeadProjects/) serves the static React build. The **BonkHeads** Supabase project stores shared tracker data. The browser connects to its Data API with a publishable key.

## Publish a change

1. On a branch, run `npm ci` and `npm run build -- --base=./`. The relative base keeps assets working under `/BonkHeadProjects/`.
2. Run `npm run dev`, switch to **Test mode**, and try saving, editing, clearing, marking multiple BOZOs, and finalizing a weekend into History.
3. When the change is ready, merge to `main`. The [Pages workflow](.github/workflows/pages.yml) runs on pushes to `main`. For a manual run, select `main` in GitHub Actions.
4. Check the [workflow run](https://github.com/TennesseeKaplan/BonkHeadProjects/actions/workflows/pages.yml) and open the public tracker. Verify the page loads and shows the current live weekend without entering sample picks.

In **Settings → Pages**, the publishing source is **GitHub Actions**. The workflow publishes `dist/` and waits for GitHub to register the artifact before deploying it.

## Database changes

The Pages workflow publishes frontend files only. Review and apply database migrations separately in the intended Supabase project. The checked-in migrations start from an existing tracker schema. A fresh project needs that baseline before those files can be applied. Keep database passwords and privileged keys outside the repo and browser bundle.
