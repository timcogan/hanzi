# Security and privacy

## For learners

Use an up-to-date browser and open Hanzi in its own tab. Use HTTPS on a trusted host or a loopback address for a local build. You can study and listen without microphone access.

| Data | Where it goes | How to remove it |
| --- | --- | --- |
| Practice recording and pitch trace | Temporary browser memory during pronunciation practice. The app never includes them in exports or uploads them. | Discard the attempt or leave the practice screen. Manage microphone permission separately in browser settings. |
| Character goal, preferences, viewed and completed character IDs, review choices, practice history and any legacy study durations | This browser profile's local storage for this origin. A reset or import can leave a recovery copy. | Close other Hanzi tabs and use **Settings → Your data → Erase progress and backups**. This also clears an unreadable recovery copy. |
| Exported JSON (`hanzi-YYYY-MM-DD.json`) | A readable, unencrypted file in the download location. Copies may be synced by the operating system. | Delete the file and any synced copies separately. |
| Optional lesson prompt | **Ask AI** prepares the character, displayed form, readings, language, script and topic locally. It excludes learning history and voice recordings. Copy and share actions use the clipboard or an app you choose. | Review the prompt before opening a chat. Clear the clipboard and browser history as needed. Third-party copies are outside Hanzi's control. |
| Optional story prompt, link and text file | **Review → Create a story with AI** prepares these locally. Copy actions use the system clipboard. System sharing sends the prompt to the app you choose. Anyone with the link or `hanzi.txt` can read the list. | Clear the clipboard and browser history as needed. Delete the file and any synced copies separately. Shared copies cannot be revoked. |
| Public lessons, scripts, fonts, illustrations and audio | The offline cache on this origin. | Clear the site's browser data to remove the cache and local progress. Export progress first if you want to keep it. |

The application has no login, analytics service or remote database. Cloudflare receives ordinary web requests, including the IP address and any lesson IDs in a direct URL. The host may process and log request data. See [Cloudflare’s privacy policy](https://www.cloudflare.com/privacypolicy/). The browser can keep URLs in its history. Opening an external link takes you to that publisher's website. Searches and exercise answers are processed locally.

The Hanzi story link encodes the selected topic, length, language, script and learned characters in a [URL fragment](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment). The browser omits the fragment from the HTTP request. This encoding offers no encryption. The link contains no timestamps, review history, recordings or account information. A shared link can be altered and should be reviewed before use.

Previewing a prompt, downloading it or opening a Hanzi link does not contact an AI service. Hanzi never fetches news. The **Today’s news** prompt asks the assistant to keep your character list out of web searches. Hanzi cannot enforce that instruction.

Selecting an [assistant shortcut](docs/REVIEW.md#sharing-a-story-prompt) opens that provider’s site.

- For lesson prompts and short story prompts, the ChatGPT and Claude buttons send the prompt in the destination URL. The service may submit it immediately or retain it. The URL may appear in history, logs or synced browser data.
- The Gemini button copies the prompt and opens the chat without including the prompt in the URL. All three buttons work this way for long lists. Pasting the prompt or attaching the text file makes its contents available to the service.

To keep study data on your device, use a local model and check your clipboard and download folder sync settings.

The three search boxes ask the browser to disable spell checking, autocorrection and autocomplete. The site also asks browsers to [disable DNS prefetching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-DNS-Prefetch-Control). Browser support varies. System keyboards, extensions, browser synchronization and browser cloud services operate independently of Hanzi.

People with access to an unlocked browser profile, privileged extensions and other scripts served from the same origin may read local study history. Use a separate profile on a shared device. Browser deletion does not erase external backups or guarantee forensic erasure. Storage may be unavailable or evicted. Keep a private export if you rely on this history.

## Runtime protections

- Only an explicit recording action requests audio access. Cancellation, navigation and a hidden page invalidate pending requests. If a browser returns a stream later, the app stops its tracks. The browser owns the permission dialog. See [capture limits and playback](docs/AUDIO.md).
- The importer checks the file size before reading and validates up to 8 MiB of JSON against the current schema and a replay of the history. Use your own trusted exports. Validation cannot establish who created a file. The storage layer checks for stale tabs, but multiple local storage writes are not atomic. See [recovery behavior](docs/REVIEW.md).
- The production [content security policy](scripts/security.mjs) restricts code, styles, fonts, assets and connections to the site. Temporary audio also uses blob URLs. The page requests no referrer. The [preview and supported hosts](docs/DEPLOYMENT.md) additionally deny framing and restrict camera, microphone and other permissions via HTTP headers. The browser requires an HTTP header for [frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors). On hosts without that header an embedded copy only offers a link to open the app in its own tab.
- The build adds SHA-384 integrity values to entry scripts, styles and offline requests. The worker caches a specific set of public resources on the same origin. A failed installation drops the incomplete revision. Integrity checks can catch changed assets when the HTML and worker are trusted. An attacker controlling the deployment could replace these trust anchors as well.

## For maintainers

Serve only the built `dist/` directory on a dedicated HTTPS origin. Never put private files in `public/`. The build checks an allowlist, rejects symbolic links there and verifies recording checksums. Use Vite development and preview servers only for local work. Close earlier tabs after an update so the new worker can take control.

Use the lockfile and `npm ci --ignore-scripts`. Review dependency and workflow changes before running them. Explicit project scripts still run code on the build machine. [npm audit](https://docs.npmjs.com/cli/v11/commands/npm-audit/) checks reported advisories and `npm audit signatures` checks package signatures. Neither establishes that all code is harmless. CI tests pull requests with read-only repository access.

Protect `main` and use one [deployment method](docs/DEPLOYMENT.md). Deployment credentials can affect other Workers in the account. Review the permissions of Cloudflare's generated token when using Workers Builds. If GitHub Actions publishes the site, restrict the production environment to `main` and expose the token only to the final deployment step. Manage the domain separately. Disable automatic script injection and HTML changes on this hostname to preserve the integrity checks.

The optional font and offline voice generation tools run outside the browser and the standard build. Run them in a trusted checkout with reviewed inputs and isolated, current tools. They write generated files in the project.

Follow the [test guide](docs/TESTING.md) and verify the [actual hosting headers](docs/DEPLOYMENT.md) on release. Report suspected issues privately to the repository maintainer using a minimal reproduction with artificial data. Omit recordings, personal exports, tokens and identifiable browser traces.
