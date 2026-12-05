# Themez

A public record of experiments on sameness in AI-built landing pages: the same briefs run through different setups, shown side by side with what repeats.

## Run the site

```bash
npm install
npm run dev
```

## Rerun the experiment

`experiments/sameness/run.sh` generates pages with the `hermes` CLI and skips ones that already exist.
`sheet.mjs` screenshots them (needs `npm i --no-save playwright`). The site reads the briefs, layouts and
pages from that folder; its wall images are in `src/assets/wall/`, and the counts are written in `src/data.ts`.
