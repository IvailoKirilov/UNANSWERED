import { writeFileSync } from 'node:fs'
import { linesBG } from '../src/lines.js'
const rows = [['Файл', 'Роля', 'Реплика']]
for (const [id, [role, text]] of Object.entries(linesBG)) rows.push([id + '.mp3', role, text])
const csv = rows.map((row) => row.map((cell) => '"' + cell.replaceAll('"', '""') + '"').join(','))
writeFileSync(new URL('../docs/lines.csv', import.meta.url), '\uFEFF' + csv.join('\n') + '\n')
console.log(rows.length - 1, 'реплики')
