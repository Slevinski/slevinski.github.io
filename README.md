# steveslevinski.me

Use Node 22.22 or later and Python 3. From a clean checkout, run

```sh
npm ci
npx playwright install --with-deps chromium
npm run check
npm run build
npm test
```

The build reads the [public platform manifest](https://github.com/sutton-signwriting/platform-record/blob/main/platform-manifest.json). Playwright serves the existing `build/` directory with Python’s static server. Rebuild before testing changes.

Run `npm run dev` for local editing. The first heading and opening paragraph of each file in `src/content/` supply the page heading and preview. Keep the opening paragraph in plain text.

Pull requests and pushes to main run checks. Deployment requires a manual run on main with **Publish the tested build to GitHub Pages** selected. At launch, configure GitHub Pages to use GitHub Actions and set the custom domain to steveslevinski.me. The workflow deploys the same directory that passed the browser tests.
