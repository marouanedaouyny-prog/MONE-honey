# m-one — Raw Honey

Premium raw honey e-commerce storefront. Wildflower, acacia, buckwheat, manuka, lavender, and chestnut honey harvested the slow, natural way — cold-extracted below hive temperature, gravity-strained, never pasteurised or blended.

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS 4
- Express server
- WebGL canvas for honey jar / pour visuals
- Framer Motion

## Scripts

```bash
npm install
npm run dev      # dev server on :3000
npm run build    # production build to dist/
npm run preview  # preview production build
npm run lint     # typecheck
```

## Project structure

```
index.html          # entry HTML with embedded styles + inline app logic
package.json        # deps and scripts
vite.config.ts      # Vite + Tailwind config, copies src/assets into dist/
tsconfig.json
.env.example        # copy to .env and fill in your keys
src/
  App.tsx           # React app root
  main.tsx          # React entry
  index.css         # global styles
  honeyCore.ts      # WebGL / honey visuals core
  honeyCore.test.ts # tests for honey core
  assets/           # images, fonts, etc.
```

## Varieties

| Variety | Hive | Price 250g | Price 500g |
|---------|------|-----------|-----------|
| Wildflower | Epirus · 1,150 m | $18 | $32 |
| Acacia | Piedmont · 420 m | $21 | $36 |
| Buckwheat | Loire · 280 m | $22 | $38 |
| Manuka | Northland · 190 m | $34 | $62 |
| Lavender | Valensole · 620 m | $24 | $42 |
| Chestnut | Cévennes · 780 m | $23 | $40 |

## License

Private project — all rights reserved.