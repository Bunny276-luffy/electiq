import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const pyScript = join(__dirname, 'verify_stage_4c_49_skeletons.py')
const res = spawnSync('python', [pyScript, ...process.argv.slice(2)], { stdio: 'inherit' })
process.exit(res.status ?? 1)
