import { readFile } from 'node:fs/promises'

const client = await readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
const host = await readFile(new URL('../lib/index.js', import.meta.url), 'utf8')
const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))

const checks = [
  ['client loader id', client.includes('id: "dsh-cc-usage-sidebar"')],
  ['new client store module', client.includes('require("@deepseek-ai/dsh-client-store")')],
  ['removed runtime/client module', !client.includes('@deepseek-ai/dsh-client-runtime/client')],
  ['sidebar action slot', client.includes('sidebar.footer.action')],
  ['overlay slot', client.includes('shell.overlay')],
  ['client injects slots and locale', client.includes('var inject = ["slots", "locale"]')],
  ['host exports apply', host.includes('export function apply(ctx)')],
  ['host injects webServer', host.includes("ctx.inject(['webServer']")],
  ['usage route', host.includes("'/api/cc-usage/data'")],
  ['manifest omits removed runtime injection', !manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-runtime')],
]

let failed = false
for (const [label, ok] of checks) {
  process.stdout.write(`${ok ? 'ok' : 'FAIL'} - ${label}\n`)
  if (!ok) failed = true
}

if (failed) process.exitCode = 1
