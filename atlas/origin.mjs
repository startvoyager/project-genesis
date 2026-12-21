import { PairWorld } from './engine.mjs'
import { writeFileSync, appendFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'

class Origin extends PairWorld {
  constructor(seed, mutation, log) {
    super(seed)
    this.mutation = mutation
    this.log = log
    this.first = null
    this.peak = 0
    this.crossings = 0
    for (const c of this.cells) {
      c.dna.diet *= 0.72
      this.record(c)
    }
  }
  record({id,parent,family,generation,dna}) {
    this.log?.({tick:this.tick,id,parent,family,generation,dna})
  }
  spawn(parent) {
    super.spawn(parent)
    if (!parent) return
    const c = this.cells.at(-1)
    if (parent.dna.diet <= .72 && c.dna.diet > .72) this.crossings++
    this.record(c)
  }
  move(c) {
    const before = this.kills
    super.move(c)
    if (before < this.kills && !this.first) {
      assert(c.dna.diet > .72)
      this.first = {tick:this.tick,id:c.id}
    }
  }
  step() {
    super.step()
    this.peak = Math.max(this.peak,this.hunters())
  }
  hunters() { return this.cells.filter(c=>c.dna.diet > .72).length }
  report() {
    return {seed:this.seed,mutation:this.mutation,tick:this.tick,births:this.serial-64,
      crossings:this.crossings,first:this.first,kills:this.kills,peak:this.peak,
      hunters:this.hunters(),alive:this.cells.length,
      depth:Math.max(0,...this.cells.map(c=>c.generation))}
  }
}

if (process.argv[2] === '--live') {
  const file = process.argv[3]
  if (!file || existsSync(file)) throw Error('Supply a new journal path')
  const w = new Origin(735,16,row=>appendFileSync(file,JSON.stringify(row)+'\n'))
  const timer = setInterval(()=>{
    for(let i=0;i<100 && w.cells.length;i++) w.step()
    console.log(JSON.stringify(w.report()))
    if(!w.cells.length) clearInterval(timer)
  },1000)
} else {
  const results = [], births = []
  for(let seed=734;seed<750;seed++) {
    for(const rate of [0,16]) {
      const w = new Origin(seed,rate,seed===735 && rate ? row=>births.push(row) : null)
      assert.equal(w.hunters(),0)
      while(w.tick<10000) w.step()
      if(!rate) assert.equal(w.kills+w.crossings+w.mutations,0)
      assert.equal(w.serial,w.cells.length+w.deaths)
      results.push(w.report())
    }
  }
  writeFileSync('evidence/origin.json',JSON.stringify(results,null,2)+'\n')
  writeFileSync('evidence/births.ndjson',births.map(r=>JSON.stringify(r)).join('\n')+'\n')
}
