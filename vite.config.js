import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import { defineConfig } from 'vite'

const repo = process.env.GITHUB_REPOSITORY?.split('/').pop() || 'pocket-mart'

export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? `/${repo}/` : '/',
  build: {
    rolldownOptions: {
      input: ['index.html', 'games/mart/index.html', 'games/eats/index.html'],
    },
  },
  plugins: [
    {
      name: 'pocket-town-offline',
      apply: 'build',
      async writeBundle({ dir }) {
        const files = (
          await readdir(dir, { recursive: true, withFileTypes: true })
        )
          .filter((entry) => entry.isFile() && entry.name !== 'sw.js')
          .map((entry) => relative(dir, join(entry.parentPath, entry.name)))
          .sort()
        const worker = await readFile(
          new URL('./service-worker.js', import.meta.url),
          'utf8',
        )
        const hash = createHash('sha256').update(worker)
        for (const file of files) {
          hash
            .update(file)
            .update('\0')
            .update(await readFile(join(dir, file)))
        }
        const version = hash.digest('hex')
        const urls = files.map((file) =>
          file.split(sep).map(encodeURIComponent).join('/'),
        )
        await writeFile(
          join(dir, 'sw.js'),
          `const version = ${JSON.stringify(version)}\nconst assets = ${JSON.stringify(urls)}\n${worker}`,
        )
      },
    },
  ],
}))
