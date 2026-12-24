// Vercel runs this file at /api/scan. On your own computer, vite.config.js does the same job.
// Set GEMINI_API_KEY in Vercel: Project, Settings, Environment Variables.
import { scanHandler } from '../server/scan.js'

export const config = { maxDuration: 30 } // the browser gives up at 25 seconds

export default {
  async fetch(request) {
    const handler = scanHandler({
      key: process.env.GEMINI_API_KEY?.trim(),
      model: process.env.GEMINI_MODEL?.trim() || undefined,
    })
    // The handler speaks Node's request and response, so pass on the few parts it uses.
    const req = {
      method: request.method,
      headers: Object.fromEntries(request.headers),
      async* [Symbol.asyncIterator]() { yield* request.body ?? [] },
    }
    return new Promise((resolve) => {
      let init
      handler(req, {
        writeHead: (status, headers) => { init = { status, headers } },
        end: (body) => resolve(new Response(body, init)),
      })
    })
  },
}
