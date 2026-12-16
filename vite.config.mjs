import { defineConfig } from 'vite'
import { disclosures } from './scripts/disclosures.mjs'
import { commonHeaders, policy, productionHeaders } from './scripts/security.mjs'
import { checkPublicFiles } from './scripts/public-files.mjs'

export default defineConfig({
  server: { cors: false, headers: commonHeaders },
  preview: { cors: false, headers: productionHeaders },
  // Cache pronunciation tables independently of changes to the application.
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'audio-index', test: /\/audio\/(native|synthetic)Index\.json$/ }],
        },
      },
    },
  },
  plugins: [
    {
      name: 'mandarin-public-files',
      configResolved() {
        checkPublicFiles()
      },
    },
    {
      name: 'mandarin-production-policy',
      apply: 'build',
      transformIndexHtml() {
        return [
          {
            tag: 'meta',
            attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
            injectTo: 'head-prepend',
          },
        ]
      },
    },
    {
      name: 'mandarin-attribution',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const path = req.url?.split('?')[0].slice(1)
          if (!Object.hasOwn(disclosures, path)) return next()
          res.setHeader(
            'Content-Type',
            path.endsWith('.json') ? 'application/json' : 'text/plain;charset=UTF-8',
          )
          res.end(disclosures[path]())
        })
      },
      generateBundle() {
        for (const [fileName, source] of Object.entries(disclosures)) {
          this.emitFile({ type: 'asset', fileName, source: source() })
        }
      },
    },
  ],
})
