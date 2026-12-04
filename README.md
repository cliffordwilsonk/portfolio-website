# Clifford Kwame Wilson — portfolio

My personal site: projects, notes and contact details. Designed as a school exercise book by day (ruled paper, ballpoint blue, a red margin line) and "midnight ink" by night.

Live: https://portfolio-website-indol-phi-18.vercel.app

## Built with

- [Astro](https://astro.build) 7, with content collections for projects and notes
- Tailwind CSS 4
- GSAP for the doodle and scroll animations (respects `prefers-reduced-motion`)
- Deployed on Vercel

## Run it locally

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
npm run check    # type-check
```

## Where things live

- `src/content/projects/` and `src/content/notes/`: the case studies and notes, in Markdown
- `src/data/site.ts`: name, links and the Fomla install count
- `src/styles/global.css`: design tokens for light and dark themes
- `src/scripts/motion.ts`: animations; `src/scripts/rules.ts` keeps text sitting on the ruled lines
