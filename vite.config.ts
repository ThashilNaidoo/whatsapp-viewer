import { randomBytes } from 'node:crypto'
import type { ServerResponse } from 'node:http'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * `npm run dev:real`: runs the real chat and media endpoints on this computer, without the
 * Google login. It signs itself in with a throwaway secret, so the deployed code needs no
 * way around the login.
 */
function realData(): Plugin {
  return {
    name: 'real-data',
    configureServer(server) {
      process.env.SESSION_SECRET = randomBytes(32).toString('hex')
      process.env.ALLOWED_EMAILS = 'local@localhost'

      const answer = async (endpoint: string, url: string, response: ServerResponse) => {
        const { sessionCookie } = await server.ssrLoadModule('/api/_lib/session.ts')
        const { GET } = await server.ssrLoadModule(`/api/${endpoint}.ts`)
        const cookie = sessionCookie('local@localhost').split(';')[0]
        const result: Response = await GET(
          new Request(new URL(url, 'http://localhost'), { headers: { cookie } }),
        )
        response.writeHead(result.status, Object.fromEntries(result.headers))
        response.end(Buffer.from(await result.arrayBuffer()))
      }

      for (const endpoint of ['chat', 'media']) {
        server.middlewares.use(`/api/${endpoint}`, (request, response, next) => {
          answer(endpoint, request.url ?? '/', response).catch(next)
        })
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), mode === 'real' && realData()],
}))
