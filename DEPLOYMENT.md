# GitHub Pages deployment

This project is configured for the repository `arnav-joshi27/updated-portfolio`.

Live URL: https://arnav-joshi27.github.io/updated-portfolio/

## Requirements

- Node.js 22 (npm is included)
- Git
- A GitHub repository named `updated-portfolio`

## Run locally 

```bash
npm ci
npm run dev
```

## Verify the production build

```bash
npm ci
npm run build:check
npm run preview
```

The verification step checks that:

- `dist/index.html` exists and references the `/updated-portfolio/` asset base.
- Both hero images are present in the build output.
- All 238 numbered hardware animation frames are present.
- The compiled JS/CSS references the hero and hardware images using the GitHub Pages repository prefix.

Do not deploy if `npm run build:check` fails.

## Deploy to GitHub Pages

1. Push the project contents to the `main` branch of `arnav-joshi27/updated-portfolio`.
2. In GitHub, open **Settings → Pages**.
3. Set **Build and deployment → Source** to **GitHub Actions**.
4. Open the **Actions** tab and wait for the `Deploy portfolio to GitHub Pages` workflow to finish.
5. Test the live page in a private/incognito window or after a hard refresh.

The workflow builds the site, verifies the output, and only then uploads `dist` to GitHub Pages.

## Important asset-path rule

Do not use root-relative paths such as `/images/example.png` for files in `public/`.
Use `import.meta.env.BASE_URL`, for example:

```js
const imageUrl = `${import.meta.env.BASE_URL}images/example.png`
```

The Vite `base` in `vite.config.js` must remain `/updated-portfolio/` for this repository. If the repository name changes, update the base and this verification script together.
