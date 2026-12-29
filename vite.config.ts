import { copyFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const rootDir = dirname(fileURLToPath(import.meta.url))

function copyOpenApiSpec() {
  return {
    name: 'copy-openapi-spec',
    buildStart() {
      mkdirSync(resolve(rootDir, 'public'), { recursive: true })
      copyFileSync(
        resolve(rootDir, 'spec/openapi.yaml'),
        resolve(rootDir, 'public/openapi.yaml'),
      )
    },
  }
}

export default defineConfig({
  base: '/apac-payments-api/',
  plugins: [react(), copyOpenApiSpec()],
})
