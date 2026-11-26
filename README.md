# pattapehchan
A plain-language, mobile-first guide to land records and inheritance shares. CS-337 HCI project.
Team: Fathima, Tahreem, Sarmad

## Run locally

Use Node.js 24 LTS and npm. From the project directory, run:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). The app runs with bundled data and browser storage, with no backend or `.env` file required.

Run `npm run lint` to check the source and `npm run build` to build the site into `dist/`.

Run `node tools/verify-product.mjs` for the product smoke checks. See [HCI evaluation and demo](HCI_EVALUATION.md) for the feature rationale, demo sequence, and participant evaluation protocol.
