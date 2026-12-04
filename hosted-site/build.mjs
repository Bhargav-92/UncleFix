import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const assets = {}
for (const [file,type] of Object.entries({'index.html':'text/html','style.css':'text/css','app.js':'text/javascript','auth.html':'text/html','workspace.html':'text/html','workspace.css':'text/css','icons.js':'text/javascript','auth.js':'text/javascript','landing.js':'text/javascript','gsap.min.js':'text/javascript','ScrollTrigger.min.js':'text/javascript','motion.js':'text/javascript','hero.jpg':'image/jpeg','workshop.jpg':'image/jpeg','repair-guide.css':'text/css','guide-scroll.js':'text/javascript','cabinet-repair.webp':'image/webp','workshop-carpenter.webp':'image/webp','outfit-latin-wght-normal.woff2':'font/woff2','outfit-license.txt':'text/plain'})) {
  assets['/'+file] = [type,readFileSync('dist/'+file).toString('base64')]
}
const handler = 'export default {fetch: serveSite}'
const webTypes = {'.js':'text/javascript','.css':'text/css','.html':'text/html','.woff2':'font/woff2','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'}
for (const file of ['index.html', ...readdirSync('dist/webapp/assets').map(name => 'assets/' + name)]) {
  assets['/webapp/' + file] = [webTypes[extname(file)], readFileSync('dist/webapp/' + file).toString('base64')]
}
mkdirSync('dist/server',{recursive:true})
mkdirSync('dist/.openai',{recursive:true})
copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
writeFileSync('dist/server/index.js', readFileSync('server.mjs','utf8')+'\nconst assets = '+JSON.stringify(assets)+'\n'+handler)
