import fs from 'node:fs';
import assert from 'node:assert/strict';
import {ROCK} from '../../src/world/numbers.mjs';
import {parcels,compact,burialProfile} from '../../src/world/burial.mjs';
const read=name=>JSON.parse(fs.readFileSync(new URL('../../docs/land/marine/'+name+'.jsonl',import.meta.url)));
export function burialCases(material,crest){
  const history=read('history'),capture=read('column');
  assert.deepEqual(history.before,capture.before);
  assert.deepEqual(history.after,capture.after);
  const merged=parcels(history,.25,false);
  const drops=merged.slice(1).map((p,i)=>merged[i].age-p.age).filter(v=>v>0);
  assert.equal(drops.length,19);
  assert.equal(Math.max(...drops),7350000);
  const m={...material,floor:-10,looseBankRate:material.bankRate*ROCK.loose.weak/ROCK.sandstone.weak};
  const slices=parcels(history,.25,true);
  assert.ok(slices.every((p,i)=>!i||p.age>=slices[i-1].age));
  function use(mud,bondYears,parts=slices){
    const column=compact(parts,{mud,bondYears});
    return {floor:m.floor,profile:burialProfile(column,crest,m,mud)};
  }
  // Controlled unroofing: remove 300 m of original packet thickness
  // while keeping burial memory. Re-anchor at the same opening height.
  let left=300;
  const exposed=[];
  for(const p of slices){
    const cut=Math.min(left,p.h);
    left-=cut;
    if(p.h>cut)exposed.push({...p,h:p.h-cut});
  }
  const reversed=parcels({...history,sources:[...history.sources].reverse()},.25,true);
  const recovery={low:true,drift:true,returnFlow:true};
  return {
    unaltered:use(.5,Infinity,slices.map(p=>({...p,peak:0}))),
    sandMechanical:use(0,Infinity),sand:use(0,1e7),
    mudMechanical:use(1,Infinity),mud:use(1,1e7),
    mixedMechanical:use(.5,Infinity),mixed:use(.5,1e7),
    slow:use(.5,1e8),fast:use(.5,1e6),
    unroofed:use(.5,1e7,exposed),unroofedMechanical:use(.5,Infinity,exposed),
    reverseTies:use(.5,1e7,reversed),
    merged:use(.5,1e7,merged),
    fine:use(.5,1e7,parcels(history,.125,true)),
    restored:{...recovery,...use(.5,1e7)},
    restoredMechanical:{...recovery,...use(.5,Infinity)}
  };
}
export function summary(){
  const history=read('history'),slices=parcels(history,.25,true);
  for(const mud of [0,.5,1]){
    const c=compact(slices,{mud});
    let grains=0;
    for(const b of c.beds)grains+=b.thickness*(1-b.phi);
    assert.ok(Math.abs(grains-c.solid)<1e-7);
    const zones=[];
    for(const [lo,hi] of [[0,5],[5,10],[10,100],[100,c.height]]){
      let age=0,peak=0,bond=0,phi=0;
      const source={};
      for(const b of c.beds){
        const h=Math.max(0,Math.min(hi,b.depth+b.thickness)-Math.max(lo,b.depth));
        if(!h)continue;
        const weight=h/(hi-lo);
        age+=b.age*weight;peak+=b.peak*weight;bond+=b.bond*weight;phi+=b.phi*weight;
        source[b.kind]=(source[b.kind]??0)+weight;
      }
      zones.push({lo,hi,age,peak,bond,phi,source});
    }
    console.log(JSON.stringify({mud,original:c.original,height:c.height,solid:c.solid,expelled:c.expelled,zones}));
  }
}

if(process.argv.includes('--summary'))summary();
