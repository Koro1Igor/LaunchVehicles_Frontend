// Run with Node 22+ against the real, seeded Go backend (not GitHub Pages).
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
const base = process.env.ORBIT_API || 'http://127.0.0.1:8080'
const token = process.env.ORBIT_TOKEN
async function get(path, params, auth = false) {
  const url = new URL(path,base)
  for(const [k,v] of Object.entries(params)) url.searchParams.set(k,String(v))
  const res = await fetch(url,{headers: auth && token ? {Authorization:`Bearer ${token}`} : {}, signal:AbortSignal.timeout(15000)})
  if(!res.ok) throw new Error(`${res.status}: ${await res.text()}`)
  return res.json()
}
const filter = {payload_min:49900,limit:20}
const p1=await get('/api/launch-vehicles',{...filter,page:1})
const p2=await get('/api/launch-vehicles',{...filter,page:2})
assert.equal(p1.items.length,20)
assert.equal(p2.items.length,20)
assert.equal(p1.page,1);assert.equal(p2.page,2)
assert.equal(p1.total,p2.total)
assert.ok(p1.items.every(x=>x.payload_kg>=49900))
assert.ok(p2.items.every(x=>x.payload_kg>=49900))
assert.equal(new Set([...p1.items,...p2.items].map(x=>x.id)).size,40)
console.log(`Pagination OK: ${p1.total} matching, ${p1.total_pages} pages, no duplicate IDs between pages 1/2`)
console.log(`Query (including likes, excluding COUNT): ${p1.query_ms} ms`)
const bad=await fetch(new URL('/api/launch-vehicles?limit=101',base))
assert.equal(bad.status,400)
const checkFeed=async(auth)=>{
 const session_id=randomBytes(16).toString('hex')
 let item=await get('/api/feed',{session_id},auth)
 const seen=new Set()
 for(let position=1;position<=100;position++){
  assert.equal(item.feed_count,100)
  assert.equal(item.feed_position,position)
  assert.equal(item.feed_batch,1)
  assert.equal(item.session_id,session_id)
  assert.ok(!seen.has(item.id),`Repeated ID ${item.id}`)
  seen.add(item.id)
  if(position===100 || position===1) console.log(`${auth?'JWT':'Guest'} batch ${item.feed_batch}, position ${item.feed_position}/100, id=${item.id}`)
  item=await get('/api/feed',{session_id,id:item.id,next:true},auth)
 }
 assert.equal(seen.size,100)
 assert.equal(item.feed_batch,2);assert.equal(item.feed_position,1);assert.equal(item.feed_count,100)
 assert.ok(!seen.has(item.id))
 console.log(`${auth?'JWT':'Guest'}: 100 unique cards; batch 2 position 1/100, id=${item.id}`)
 console.log(`Redis key: orbitlab.feed:${session_id}`)
}
await checkFeed(false)
if(token) await checkFeed(true)
else console.log('JWT test skipped: set ORBIT_TOKEN if an authenticated API test is needed.')
console.log('PASS')
