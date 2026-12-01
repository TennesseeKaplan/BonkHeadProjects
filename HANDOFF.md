# Maintainer handoff

## Weekend behavior

- The rotation is Jack → Danny → Carl → Chase → Kyle. It starts with Jack on Nov 28–29, 2026. **Edit turn** changes the assignment for the open weekend. Later turns follow the original rotation.
- Supabase keys each weekend by its Monday. The UI displays the corresponding Saturday and Sunday. The next weekend opens when the current one is finalized.
- The roster, weekend assignment, picks, and BOZO marks are stored separately. A weekend can have up to one pick per person and multiple BOZO marks.
- Finalization requires all five saved picks and at least one BOZO. The database archives the weekend and opens the following one in the same transaction. Finalized entries appear in read-only History.
- The live screen refreshes shared data about every five seconds while visible. Test mode keeps its own picks, turns, and history in browser storage. In Test mode, finalizing also opens the History tab.

## Where to look when something breaks

| Symptom | Check |
| --- | --- |
| Site opens blank after a release | Check the Pages workflow and ensure the built HTML uses relative asset paths. See [Deployment](DEPLOY.md). |
| Shared picks fail to load or save | Check whether Test mode is on, then inspect the Data API response and the BonkHeads project status. |
| The wrong weekend is open | Inspect the open week and recent finalizations in Supabase. Verify whether any entries are test data before resetting anything. |
| Fresh Supabase setup fails with missing tables | The tracked migrations require the original tracker schema. Retrieve the baseline from the existing project’s migration history first. |
