# Deploying Hanzi to Cloudflare

The intended production origin is `https://hanzi.cogan.dev/`. It needs the root of a dedicated HTTPS origin. [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) serves the contents of `dist/`. The [Wrangler configuration](../wrangler.json) names the Worker `hanzi`. It has no application code on the server, bindings or database.

GitHub Actions checks the site. Choose one publisher for `main`. The simplest setup uses Cloudflare Workers Builds. GitHub Actions can also publish the tested artifact if you prefer to manage the deployment token yourself. Keep GitHub Pages disabled.

## Verify a release locally

Use Node.js 24. From the repository root, run

```sh
npm ci --ignore-scripts --no-audit
npm audit --audit-level=high
npm audit signatures
npm test
npm run build
npm run check:cloudflare
./node_modules/.bin/playwright install --with-deps chromium webkit
npm run test:e2e
```

The Wrangler check performs a dry run. The [browser tests](TESTING.md) start a local Cloudflare emulator on port 4173. To explore the built site separately, run `npm run preview:cloudflare` and open the local URL it prints. These checks require no Cloudflare credentials. The test suite uses temporary browser profiles, so your progress stays separate.

Before pushing, review the staged changes and the author and committer of the commits you plan to publish. Use your [GitHub noreply address](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address) for private email. Keep `.env`, `.dev.vars`, `.wrangler/`, browser traces, progress exports and credentials outside Git. Never put them in `public/` or `dist/`.

## One-time setup

### Publish directly with Cloudflare Workers Builds

This setup needs no Cloudflare secrets in GitHub. [Cloudflare's generated token](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/#api-token) grants edit access to Workers scripts, KV, R2 and Worker routes across the account. Review these permissions before deploying. Hanzi uses no KV or R2, and the domain is managed separately.

1. Make sure `main` contains `wrangler.json`. Leave the GitHub repository variable `CLOUDFLARE_ACCOUNT_ID` unset so the GitHub publication job stays off. Protect `main` and require the GitHub `verify` check before merging. Cloudflare builds independently on push.
2. In the Cloudflare account for `cogan.dev`, open **Workers & Pages → Create application → GitHub** and [connect the Hanzi repository](https://developers.cloudflare.com/workers/ci-cd/builds/). If `hanzi` already exists, confirm it belongs to this project and connect it under **Settings → Build**.
3. Use Worker name `hanzi`, production branch `main`, the repository root, build command `npm run build` and deploy command `npx wrangler deploy`. Disable preview builds. Select **Save and Deploy** and check the deployment log before connecting the domain.

### Alternative publisher using GitHub Actions

Leave Workers Builds disconnected when using this option.

1. In the Cloudflare account that owns `cogan.dev`, create a dedicated Worker named `hanzi` under **Workers & Pages**. Check for an existing Worker with that name before deploying. If one exists, confirm it belongs to this project. Keep the production domain disconnected until the verified version is ready. An administrator can also create the Worker from the verified local build with `./node_modules/.bin/wrangler login` followed by `./node_modules/.bin/wrangler deploy --config wrangler.json`. That second command uploads a real deployment.
2. Create a dedicated token with **Workers Scripts Write** (**Account → Workers Scripts → Edit**) scoped to the Cloudflare account hosting Hanzi. This permission covers all Workers in that account. The [asset upload session API](https://developers.cloudflare.com/api/workers/assets/upload/methods/create-session/) lists this permission and Workers Admin. It does not list Editor for an individual Worker. Avoid granting Admin, DNS or route permissions. Keep the token out of the repository and chat.
3. In GitHub **Settings → Environments**, create `cloudflare-production`. Restrict deployment branches to the branch `main`. Add the token as an **environment secret** named `CLOUDFLARE_API_TOKEN`. Protect the main branch and review changes to the workflow and lockfile.
4. When ready to enable deployments, open **Settings → Secrets and variables → Actions → Variables** in GitHub. Add the Cloudflare account ID as the **repository variable** `CLOUDFLARE_ACCOUNT_ID`. The job condition reads this variable before entering the environment. If the variable is absent, publication is skipped and verification still runs.
5. Push to `main`, or run **Actions → Test and publish Hanzi → Run workflow** on `main`. Wait for both jobs to pass. The automated deployment leaves the custom domain under your control. The [workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/) address and preview URLs are disabled.

### Connect the domain after the first successful deployment

1. For `hanzi.cogan.dev`, disable automatic Web Analytics beacon injection, Rocket Loader and other rules that rewrite HTML, scripts or styles. Review any inherited zone settings. Injected code can violate the content security policy or change the bytes needed by the offline cache. Allow ordinary HTTPS access to the static files without an interstitial challenge.
2. In Cloudflare, open **Workers & Pages → hanzi → Settings → Domains & Routes → Add → Custom Domain**. Enter `hanzi.cogan.dev`. Verify any conflicting DNS record before replacing it. [Cloudflare creates the DNS record and certificate](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/). Leave the domain in the dashboard. Wrangler intentionally omits routes so subsequent releases only update the Worker.

## Release behavior

The [workflow](../.github/workflows/deploy.yml) runs validation, dependency audits, tests, compilation and a Wrangler dry run on pull requests, pushes to main and manual runs. On main it uploads the verified static directory as the `hanzi-site` artifact for three days. Workers Builds compiles its own copy from source. The optional GitHub publication job downloads the verified artifact on a fresh runner. Only its final Wrangler step receives the GitHub environment secret. GitHub repository permissions are read-only. No production credentials are used to build or test pull requests.

[Static headers](https://developers.cloudflare.com/workers/static-assets/headers/) come from `dist/_headers`. The server serves a route like `/review` from `review/index.html` and returns 404 for missing assets. The offline installer requests `/` directly because `/index.html` can redirect. Audio, the lesson graph and fonts are bundled on the same origin.

## Check the live site

After Cloudflare issues the certificate, compare the response headers to `dist/_headers`. Use GET requests to check that each canonical URL returns 200 directly.

```sh
for path in / /review '/learn?id=%E6%9C%A8' /sw.js /audio/mu4.mp3; do
  curl -fsS -D - -o /dev/null "https://hanzi.cogan.dev$path"
done
```

In a fresh browser profile, open a direct lesson link and play a recording. Confirm that all automatic requests go to Hanzi, that the service worker takes control, and that reloading Review and playing a recording still work offline. Check the notices under **About Hanzi**. See [security and privacy](../SECURITY.md) for storage and hosting limitations.

To pause releases, disconnect Workers Builds under **Settings → Build** or, for the GitHub publisher, remove the `CLOUDFLARE_ACCOUNT_ID` repository variable. Check for in-flight jobs. To recover from a bad release, roll back to the last known good version in the Worker's **Deployments** tab, then fix or revert the change on main. Close old tabs and reload to let the service worker switch versions. Clearing browser storage also removes learning progress.
