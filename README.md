# Arnav Joshi: Portfolio
React + Vite + Tailwind 3 + Framer Motion (JavaScript only).

    npm install
    npm run dev      # development
    npm run build    # production build
 
## Updating content
- Projects, skills, experience, achievements: `src/data/*.js`
- Screenshots: add files such as `neotransit-dashboard.png` to `src/assets/images/` (names listed in `projects.js` as `img`) and wire them into `ProjectCard.jsx`; placeholders show until then.
- Pending links (NeoTransit demo video, Cyber Mage Arena demo): add to `links` in `src/data/projects.js`.
No environment variables are needed.


## Production deployment

Run `npm ci` and `npm run build:check` before deploying. See [DEPLOYMENT.md](./DEPLOYMENT.md) for GitHub Pages setup and asset-path verification.
