# Raychard Atienza, Information System Analyst II

My portfolio: government information systems built with Laravel and React.

**Live site:** https://raychardatienza.github.io/portfolio/

## What it is made of

Plain HTML, CSS and JavaScript. There is no framework, no tracking and nothing to install to view it.

- The 3D background is written directly in WebGL2. About 23,600 particles form the Philippines from real elevation data, then change shape in each section.
- The NCIP-PULSE dashboard on the page is a demo. Its services, addresses and figures are made up, and it never contacts a server.
- The page opens in light mode. The moon button switches to dark, and the choice is remembered.
- Visitors whose device asks for less motion get a still version, with a button to turn the animation on.

## Where to edit

| To change | Edit |
| --- | --- |
| Projects, experience, training, notes, Filipino text | `assets/js/content.js` |
| Headings and page text | `index.html` |
| Colors, spacing, components | `src/styles.css`, then rebuild |
| 3D scene and camera positions | `assets/js/scene.js` |
| Dashboard demo | `assets/js/pulse.js` |
| Resume and certificates | replace the PDFs in `assets/resume` and `assets/certificates` |

## Add real material

These places are ready in `assets/js/content.js`. They stay hidden until you fill them in.

- **A real screenshot for a featured project.** Save a 1600 × 1000 image in `assets/images/work/shots/`, then add `shot` and `shotAlt` to that project. NCIP-PULSE already has one to copy from. Use test data only, and get your office's approval first.
- **Results.** Add measured before-and-after figures to `IMPACT`. A commented example shows the format.
- **Quotes.** Add colleagues' words to `TESTIMONIALS`, with their permission.

## Rebuild the stylesheet

Only needed after you change `src/styles.css` or use a new Tailwind class.

```
npm install
npm run css
```

## Publish

In the repository, open **Settings > Pages**, choose **Deploy from a branch**, and pick `main` and `/ (root)`. The site address above works when the repository is named `portfolio`.
