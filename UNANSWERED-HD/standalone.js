// Run after npm run build. Vite emits a single self-contained JS chunk for this project.
import { readFileSync, writeFileSync } from 'node:fs'
const read = (path) => readFileSync('dist/' + path, 'utf8')
let html = read('index.html')
const script = html.match(/<script[^>]+src="([^"]+)"[^>]*><\/script>/)
const css = html.match(/<link rel="stylesheet"[^>]+href="([^"]+)">/)
const js = read(script[1]).replaceAll('</script', '<\\/script')
html = html.replace(script[0], '').replace(css[0], () => '<style>' + read(css[1]) + '</style>')
html = html.replace('</body>', () => '<script type="module">' + js + '</script></body>')
const license = readFileSync('THREE-LICENSE.txt', 'utf8')
// Keep the large offline file consistent across Windows and Linux builds.
const output = html + '\n<!--\n' + license + '\n-->'
writeFileSync('UNANSWERED-HD.html', output.replaceAll('\r\n', '\n'))
