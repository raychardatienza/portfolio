# Raychard Atienza, Information System Analyst II

My portfolio: government information systems built with Laravel and React.

**Live site:** https://raychardatienza.github.io/portfolio/

## What it is made of

Plain HTML, CSS and JavaScript. There is no framework, no tracking and nothing to install to view it.

- The 3D background is written directly in WebGL2. About 23,600 particles form the Philippines from real elevation data, then change shape in each section.
- The NCIP-PULSE dashboard on the page is a demo. Its services, addresses and figures are made up, and it never contacts a server.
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

## Rebuild the stylesheet

Only needed after you change `src/styles.css` or use a new Tailwind class.

```
npm install
npm run css
```

## Publish

In the repository, open **Settings > Pages**, choose **Deploy from a branch**, and pick `main` and `/ (root)`. The site address above works when the repository is named `portfolio`.
