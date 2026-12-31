const assert = require('node:assert/strict');
const model = require('./scenario-model.js');
const data = require('./scenario-data.js');
for(const [kind,split,len,forecastIndex,actualIndex] of [
  ['toronto',40,68,6,7], ['ercot',180,81,2,3]
]){
  const r=model.simulate(kind,data,2197), again=model.simulate(kind,data,2197);
  assert.deepEqual(r,again);
  assert.notDeepEqual(r.paths,model.simulate(kind,data,1234).paths);
  assert.equal(r.paths.length,128);
  assert.equal(r.points.length,len);
  assert.equal(r.params.calibrationHours,split);
  assert.ok(r.params.phi>=0&&r.params.phi<1&&r.params.sigma>0);
  assert.ok(r.params.rate>0&&r.params.jumps.length>0);
  assert.deepEqual(r.forecast,data[kind].slice(split).map(x=>x[forecastIndex]));
  assert.deepEqual(r.actual,data[kind].slice(split).map(x=>x[actualIndex]));
  const modified=structuredClone(data);
  modified[kind].slice(split).forEach(x=>x[actualIndex]+=10000);
  assert.deepEqual(r.paths,model.simulate(kind,modified,2197).paths);
  assert.deepEqual(r.params,model.simulate(kind,modified,2197).params);
  if(kind==='toronto'){
    assert.deepEqual(r.strip,data.toronto.slice(split).map(x=>x[5]));
    assert.ok(r.strip.every(p=>p>=0&&p<=1));
    for(const p of r.points) {
      assert.ok(Math.abs(.5*(p.lc+(1-p.p)*p.low+p.p*p.high)-p.forecast)<1e-6);
    }
    const spike=r.points.find(p=>p.date==='2026-12-15'&&p.hour===19);
    assert.equal(spike.actual.toFixed(2),'85.26');
    assert.equal(spike.forecast.toFixed(2),'-6.26');
  }
  for(const p of r.paths)assert.ok(p.length===len&&p.every(Number.isFinite));
  for(const [l,m,h] of r.bands) assert.ok(Number.isFinite(l)&&l<=m&&m<=h);
  console.log(kind, len+' display hours', 'phi='+r.params.phi.toFixed(3), 'jump frequency='+r.params.rate.toFixed(3));
}
const r=model.simulate('kairos',data,2197);
assert.deepEqual(r,model.simulate('kairos',data,2197));
assert.ok(r.paths.length===128&&r.paths.every(p=>p.length===81&&p[0]===100&&p.every(v=>v>0&&Number.isFinite(v))));
assert.ok(r.paths.some(p=>p===r.trace));
for(const [l,m,h] of r.bands) assert.ok(0<l&&l<=m&&m<=h);
for(const p of r.posterior) assert.ok(Math.abs(p.reduce((a,b)=>a+b,0)-1)<1e-12&&p.every(v=>v>=0&&v<=1));
const prior=[.2,.3,.5],obs=.3;
const raw=model.hmm.means.map((mu,j)=>prior.reduce((a,p,i)=>a+p*model.hmm.transition[i][j],0)*Math.exp(-.5*((obs-mu)/model.hmm.deviations[j])**2)/model.hmm.deviations[j]);
const expected=raw.map(v=>v/raw.reduce((a,b)=>a+b,0));
assert.ok(model.forward(obs,prior).every((v,j)=>Math.abs(v-expected[j])<1e-12));
console.log('PASS: all scenario model checks');
