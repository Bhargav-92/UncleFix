const categories = ['Plumbing', 'Electrical', 'Carpentry', 'Cleaning', 'Other']
const json = (data, status = 200) => Response.json(data, {status, headers: {'Cache-Control':'private, no-store'}})
const fail = (message, status) => { throw json({error:message}, status) }
function field(value, limit) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > limit) fail('Check the form fields.', 400)
  return value.trim()
}
async function dashboard(db, account, access) {
  const worker = account.role === 'worker'
  const query = worker
    ? db.prepare("SELECT * FROM jobs WHERE (stage='Open' AND city=?) OR chosen=? ORDER BY rowid DESC").bind(account.city,account.id)
    : db.prepare('SELECT * FROM jobs WHERE customer=? ORDER BY rowid DESC').bind(account.id)
  const {results} = await query.all()
  const jobs = results.map(row => {
    const job = JSON.parse(row.data)
    if (worker) job.offers = job.offers.filter(o => o.worker === account.id)
    return {...job,id:row.id,stage:row.stage,chosen:row.chosen,claimed:row.claimed}
  })
  const application = await db.prepare('SELECT status FROM worker_requests WHERE account=?').bind(account.id).first()
  const requests = access.owner ? (await db.prepare("SELECT r.account,r.trade,r.city,a.email,a.name FROM worker_requests r JOIN accounts a ON a.id=r.account WHERE r.status='pending' ORDER BY r.created").all()).results : null
  return {application:application?.status,requests,emailVerified:access.email === account.email,account:{id:account.id,name:account.name,role:account.role,email:account.email},city:account.city,jobs}
}
const cookieName = '__Host-unclefix'
const lifetime = 7 * 24 * 60 * 60
const encoder = new TextEncoder()
const hex = bytes => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,'0')).join('')
const random = size => hex(crypto.getRandomValues(new Uint8Array(size)))
const digest = async text => hex(await crypto.subtle.digest('SHA-256',encoder.encode(text)))
async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits'])
  const bits = await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-512',iterations:100000,salt:encoder.encode(salt)},key,256)
  return hex(bits)
}
function setCookie(response, value, age) {
  response.headers.set('Set-Cookie',cookieName+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age)
  return response
}
async function limit(db,key,maximum,now) {
  const count = await db.prepare(`INSERT INTO auth_limits(key,attempts,expires) VALUES(?,1,?)
    ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN expires<=? THEN 1 ELSE attempts+1 END,
    expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING attempts`)
    .bind(key,now+900,now,now).first()
  if (count.attempts > maximum) fail('Too many attempts. Try again in 15 minutes.',429)
}
async function authenticate(db, request, d, now, access) {
  const email = field(d.email,254).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof d.password !== 'string' || !d.password.length || d.password.length>256) fail('Enter a valid email and password.',400)
  await db.prepare('DELETE FROM auth_limits WHERE expires<=?').bind(now).run()
  await limit(db,'ip:'+await digest(request.headers.get('cf-connecting-ip') || 'local'),80,now)
  await limit(db,'email:'+await digest(email),12,now)
  let account
  if (d.action === 'register') {
    if (d.password.length<12) fail('Use a password of at least 12 characters.',400)
    const name = field(d.name,70)
    const salt = random(16)
    const passwordHash = salt+':'+await hashPassword(d.password,salt)
    const legacyId = request.headers.get('oai-authenticated-user-id')
    const legacyEmail = request.headers.get('oai-authenticated-user-email')?.toLowerCase()
    const legacy = legacyId && legacyEmail === email && await db.prepare('SELECT * FROM accounts WHERE identity=?').bind(legacyId).first()
    const changes = legacy
      ? await db.prepare('UPDATE OR IGNORE accounts SET email=?,password_hash=? WHERE id=? AND email IS NULL').bind(email,passwordHash,legacy.id).run()
      : await db.prepare('INSERT OR IGNORE INTO accounts(identity,name,role,email,password_hash) VALUES(?,?,?,?,?)').bind('email:'+random(24),name,'customer',email,passwordHash).run()
    if (!changes.meta.changes) fail('Account creation was unavailable. Try signing in.',409)
    account = await db.prepare('SELECT * FROM accounts WHERE email=?').bind(email).first()
  } else {
    account = await db.prepare('SELECT * FROM accounts WHERE email=?').bind(email).first()
    const [salt,stored] = (account?.password_hash || '00000000000000000000000000000000:').split(':')
    const actual = await hashPassword(d.password,salt)
    let different = actual.length ^ stored.length
    for (let i=0;i<actual.length;i++) different |= actual.charCodeAt(i) ^ (stored.charCodeAt(i) || 0)
    if (!account || different) fail('The email or password is incorrect.',401)
  }
  const token = random(32)
  await db.batch([db.prepare('DELETE FROM sessions WHERE expires<=?').bind(now),db.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(await digest(token),account.id,now+lifetime)])
  return setCookie(json({authenticated:true,...await dashboard(db,account,access)}),token,lifetime)
}
async function readSession(request, db, now = Math.floor(Date.now()/1000)) {
  const token = (request.headers.get('cookie') || '').match(/(?:^|;\s*)__Host-unclefix=([a-f0-9]{64})(?:;|$)/)?.[1]
  const sessionKey = token && await digest(token)
  const account = sessionKey && await db.prepare('SELECT a.* FROM accounts a JOIN sessions s ON s.account=a.id WHERE s.digest=? AND s.expires>?').bind(sessionKey,now).first()
  return {account, sessionKey}
}

export async function api(request, env) {
  try {
    const db = env.DB
    const email = request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase()
    const access = {email, owner:!!email && email === env.UNCLEFIX_OWNER_EMAIL?.trim().toLowerCase()}
    const now = Math.floor(Date.now()/1000)
    const {account, sessionKey} = await readSession(request,db,now)
    if (request.method === 'GET') return json(account ? {authenticated:true,...await dashboard(db,account,access)} : {authenticated:false})
    if (request.method !== 'POST') fail('Method unavailable.',405)
    if (request.headers.get('origin') !== new URL(request.url).origin || !request.headers.get('content-type')?.startsWith('application/json')) fail('Request denied.',403)
    const d = await request.json().catch(()=>null)
    if (!d || typeof d !== 'object') fail('Invalid request.',400)
    if (d.action === 'logout') {
      if (sessionKey) await db.prepare('DELETE FROM sessions WHERE digest=?').bind(sessionKey).run()
      return setCookie(json({authenticated:false}),'',0)
    }
    if (['login','register'].includes(d.action)) return await authenticate(db,request,d,now,access)
    {
      if (!account) fail('Please sign in to continue.',401)
      const worker = account.role === 'worker'
      if (d.action === 'apply') {
        if (worker || !account.email || access.email !== account.email) fail('Verify your account email before applying.',403)
        const city = field(d.city,60)
        const trade = field(d.trade,100)
        await db.prepare("INSERT INTO worker_requests(account,city,trade) VALUES(?,?,?) ON CONFLICT(account) DO NOTHING").bind(account.id,city,trade).run()
      } else if (d.action === 'approve' || d.action === 'decline') {
        if (!access.owner) fail('Only the UncleFix owner can review requests.',403)
        const id = Number(d.applicant)
        if (!Number.isSafeInteger(id)) fail('Invalid application.',400)
        const status = d.action === 'approve' ? 'approved' : 'declined'
        const decision = db.prepare("UPDATE worker_requests SET status=? WHERE account=? AND status='pending'").bind(status,id)
        const statements = []
        if (status === 'approved') {
          statements.push(db.prepare("UPDATE accounts SET role='worker',city=(SELECT city FROM worker_requests WHERE account=?) WHERE id=? AND EXISTS(SELECT 1 FROM worker_requests WHERE account=? AND status='pending')").bind(id,id,id))
        }
        statements.push(decision)
        const result = (await db.batch(statements)).at(-1)
        if (!result.meta.changes) fail('This application has already been reviewed.',409)
        if (account.id === id && status === 'approved') account.role='worker'
      } else if (d.action === 'cityform') {
        account.city = field(d.city,60)
        await db.prepare('UPDATE accounts SET city=? WHERE id=?').bind(account.city,account.id).run()
      } else if (d.action === 'newjob' && !worker) {
        if (!categories.includes(d.cat)) fail('Choose a service.',400)
        const job = {title:field(d.title,90),desc:field(d.desc,1200),city:field(d.city,60),cat:d.cat,offers:[]}
        await db.batch([db.prepare('INSERT INTO jobs(id,customer,city,data) VALUES(?,?,?,?)').bind(crypto.randomUUID(),account.id,job.city,JSON.stringify(job)),db.prepare('UPDATE accounts SET city=? WHERE id=?').bind(job.city,account.id)])
        account.city = job.city
      } else if (d.action === 'claim' && worker) {
        await db.prepare("UPDATE jobs SET claimed=? WHERE chosen=? AND stage='Paid' AND claimed IS NULL").bind(new Date().toISOString(),account.id).run()
      } else {
        const row = await db.prepare('SELECT * FROM jobs WHERE id=?').bind(field(d.id,100)).first()
        if (!row) fail('Job unavailable.',404)
        const job = JSON.parse(row.data)
        let {chosen,stage} = row
        const owner = !worker && row.customer === account.id
        const assigned = worker && chosen === account.id
        if (d.action === 'quote' && worker && stage === 'Open' && row.city.toLowerCase() === account.city.toLowerCase()) {
          const price = Number(d.price)
          if (!Number.isFinite(price) || price<1 || price>10000000 || job.offers.some(o=>o.worker===account.id)) fail('Check your quote.',400)
          job.offers.push({worker:account.id,name:account.name,price:Math.round(price*100)/100})
        } else if (d.action==='choose' && owner && stage==='Open' && job.offers.some(o=>o.worker===Number(d.value))) {
          chosen=Number(d.value)
          stage='Selected'
        } else if (d.action==='confirm' && assigned && stage==='Selected') stage='Booked'
        else if (d.action==='finish' && assigned && stage==='Booked') stage='Completed'
        else if (d.action==='pay' && owner && stage==='Completed') stage='Paid'
        else if (d.action==='review' && owner && stage==='Paid' && !job.review && [1,2,3,4,5].includes(Number(d.stars))) job.review={text:field(d.text,500),stars:Number(d.stars)}
        else fail('This action is unavailable for your account or job status.',403)
        const result=await db.prepare('UPDATE jobs SET data=?,stage=?,chosen=?,revision=revision+1 WHERE id=? AND revision=?').bind(JSON.stringify(job),stage,chosen,row.id,row.revision).run()
        if (!result.meta.changes) fail('The job changed. Refresh and try again.',409)
      }
    }
    return json({authenticated:true,...await dashboard(db,account,access)})
  } catch (error) {
    return error instanceof Response ? error : json({error:'Could not load your workspace. Please try again.'},500)
  }
}

const appRoutes = new Set(['/client','/worker','/apply','/login','/signup'])
const pageHeaders = {'Cache-Control':'private, no-store', 'Vary':'Cookie'}
function redirectPage(path) {
  return new Response(null, {status:302, headers:{...pageHeaders, Location:path}})
}
async function serveSite(request,env) {
  const url = new URL(request.url)
  const path = url.pathname.replace(/\/$/, '') || '/'
  if (path === '/api/workspace') return api(request, env)
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, {status:405})
  if (path === '/worker/login' || path === '/worker/signup')
    return redirectPage(path === '/worker/login' ? '/login' + url.search : '/signup?join=worker')
  let file = path
  if (path === '/' || path === '/index.html') {
    if (url.searchParams.has('join')) return redirectPage(url.searchParams.get('join') === 'worker' ? '/apply' : '/login')
    file = '/index.html'
  } else if (appRoutes.has(path) || path === '/api/session') {
    if (path !== url.pathname) return redirectPage(path + url.search)
    const {account} = await readSession(request,env.DB)
    if (path === '/api/session') return json({role:account?.role ?? null})
    const apply = path === '/apply' || url.searchParams.get('join') === 'worker'
    const category = url.searchParams.get('repair')
    const intent = apply ? '?join=worker' : category === '' || categories.includes(category) ? '?repair=' + encodeURIComponent(category) : ''
    if (!account) {
      if (path === '/apply') return redirectPage('/login' + intent)
      // The React shell checks the tab's demo session before rendering a workspace.
      // Live workspace data still requires an authenticated API session.
      file = '/webapp/index.html'
    } else {
      const target = account.role === 'worker' ? '/worker' : apply ? '/apply' : '/client'
      if (path !== target) return redirectPage(target + (target === '/client' ? intent : ''))
      file = '/workspace.html'
    }
  } else if (path === '/workspace.html' || path === '/auth.html') {
    return redirectPage(path === '/workspace.html' ? '/client' : '/login')
  }
  const asset = assets[file]
  if (!Array.isArray(asset)) return new Response('Page unavailable',{status:404})
  const [type,content] = asset
  const headers = {'Content-Type':type,'X-Content-Type-Options':'nosniff'}
  if (file.endsWith('.html')) Object.assign(headers,pageHeaders)
  return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(content), c => c.charCodeAt(0)), {headers})
}
