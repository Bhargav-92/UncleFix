import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const assets = {}
for (const [file,type] of Object.entries({'index.html':'text/html','style.css':'text/css','app.js':'text/javascript','gsap.min.js':'text/javascript','ScrollTrigger.min.js':'text/javascript','motion.js':'text/javascript','hero.jpg':'image/jpeg','workshop.jpg':'image/jpeg','repair-guide.css':'text/css','guide-scroll.js':'text/javascript','cabinet-repair.webp':'image/webp','workshop-carpenter.webp':'image/webp','outfit-latin-wght-normal.woff2':'font/woff2','outfit-license.txt':'text/plain'})) {
  assets['/'+file] = [type,readFileSync('dist/'+file).toString('base64')]
}
const handler = `
export default {
  async fetch(request,env) {
    const path = new URL(request.url).pathname
    if (path === '/api/workspace') return api(request,env)
    const asset = assets[path === '/' ? '/index.html' : path]
    if (!Array.isArray(asset)) return new Response('Page unavailable',{status:404})
    const [type,content] = asset
    return new Response(Uint8Array.from(atob(content),c=>c.charCodeAt(0)),{headers:{'Content-Type':type,'X-Content-Type-Options':'nosniff'}})
  }
}
`
mkdirSync('dist/server',{recursive:true})
mkdirSync('dist/.openai',{recursive:true})
copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
writeFileSync('dist/server/index.js', readFileSync('server.mjs','utf8')+'\nconst assets = '+JSON.stringify(assets)+'\n'+handler)
