# Static deployment

The intended origin is `https://hanzi.cogan.dev/`. The application uses root-relative paths. A default repository subdirectory such as `owner.github.io/hanzi/` would need a base-path change throughout the build, route handling, worker and audio paths.

## Before the first push

Check the [email address Git will publish](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address) with `git var GIT_AUTHOR_IDENT` and `git var GIT_COMMITTER_IDENT`. Use your GitHub-provided private address if you prefer. Check `git remote -v` locally and keep credentials out of remote URLs.

Review `git status --short` and `git diff --cached --check`. Include the source, media, tests, manifests, licenses and workflow. Exclude learner exports, local credentials, browser traces, dependencies and build output. To check the exact files ready to commit, run the following from the project root in a POSIX shell with Node 24 and the Playwright browsers installed.

```sh
(
  set -e
  release_dir=$(mktemp -d)
  echo "$release_dir"
  git checkout-index --all --prefix="$release_dir/"
  cd "$release_dir"
  npm ci --ignore-scripts --no-audit
  npm audit --audit-level=high
  npm audit signatures
  npm test
  npm run build
  npm run test:e2e
)
```

The temporary directory contains only the staged snapshot at extraction time. Remove that directory after testing. Follow the [test guide](TESTING.md) for browser prerequisites and manual release checks.

## GitHub Pages

1. Put this project at the root of the desired GitHub repository. The [workflow](../.github/workflows/pages.yml) checks pull requests and main-branch pushes. It publishes only a successful main build, including manual workflow runs on main. Coordinate the initial push with repository owners.
2. Under **Settings → Pages → Build and deployment**, select **GitHub Actions**. Allow the `github-pages` environment to deploy from main. The workflow builds on Node 24, checks the data, runs unit and browser tests and uploads only `dist/`. Only the deployment job receives Pages write and OIDC permissions. See [GitHub's Pages workflow instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
3. Verify control of the domain with GitHub and set **Custom domain** to `hanzi.cogan.dev` in Pages settings. The repository also includes [public/CNAME](../public/CNAME). Actions deployments require the Pages setting. The file alone cannot configure GitHub or DNS.
4. Following [GitHub's custom subdomain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site), configure one CNAME at `hanzi` in the `cogan.dev` zone pointing to the repository owner's default Pages hostname, such as `OWNER.github.io`. Use the actual account or organization, with no scheme or repository path. Check for conflicts with existing records before making changes.
5. Check `dig +short CNAME hanzi.cogan.dev`. After DNS verification and certificate provisioning, enable **Enforce HTTPS**. Test the root, a direct lesson URL, a sound, the offline cache and the notices under **About**. Microphone recording and the service worker require a secure context outside localhost.

The deployed provenance manifest records educational review status and is linked from **About Hanzi**. No cron, daily commit, API key or running server is required. Repository creation, remote publication, DNS and certificate activation are separate hosting steps.

## Other static hosts

Run `npm ci --ignore-scripts`, `npm test` and `npm run build`. Serve the contents of `dist/` from a dedicated HTTPS origin with directory indexes and correct MIME types for JS, JSON, WOFF2, MP3 and WebP. Routes have their own index files. Keep the root index, worker, non-hashed audio, manifests and artwork revalidatable. Long-lived immutable caching is appropriate for Vite's hashed files. A rollback can redeploy the prior known-good artifact. Close existing tabs before retesting a worker update. Export local progress before any operation that clears site storage.

## Release security checks

Compare the response headers on the actual host with `dist/_headers`. Use `curl -fsSI https://hanzi.cogan.dev/` and repeat for `/learn/` and `/sw.js`. The preview sends these headers directly. A static host must support that file format or apply the rules through its own configuration. Do not assume GitHub Pages applies the file. Where a header is missing, use a host or edge service with explicit header control if you need that protection. See the [browser fallback and limits](../SECURITY.md).

Disable script injection and automatic rewriting of the HTML, JavaScript and stylesheets. Verify that the browser accepts the integrity hashes and installs the worker from a fresh profile. Restrict writes to the deployment branch and protect the Pages environment. Review action and dependency updates before merging.
