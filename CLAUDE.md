
# Algoscope

DSA and system design lessons. Start here; do not re-explore the code to add a problem.

## Add a DSA problem
1. Copy `src/content/dsa/_template.ts` to `<slug>.ts`. `two-sum.ts` is the full reference.
2. Register it: one line in `src/content/catalog.ts` (and remove it from `DSA_PLANNED`), one in `src/components/viz/Player.tsx`.
3. `npm run check -- <slug>` must pass (line mapping, expected answers, real Python and Java). C is not compiled here.
4. Video: see `../algoscope-video/README.md`. Videos are slow and steady, at least 2 to 3 minutes.
5. `npm run build`. Screenshot in the browser only when a new kind of visual was added.

## Visuals the player already draws (fields of `Step` in `src/content/types.ts`)
Array with cell states and pointers (`i j lo hi mid left right`), hash map, variables, extra labelled rows
(`rows`, for prefix sums or DP tables), result banner. Trees, graphs and linked lists need a new view once.

## Rules
- A complexity level appears only if a real solution has it.
- Plain C (not C++). English only for now. PostHog runs on production only.
