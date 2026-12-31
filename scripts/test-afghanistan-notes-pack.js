#!/usr/bin/env node
"use strict";
const fs=require("node:fs");
const vm=require("node:vm");
const sandbox={window:{CBE_COUNTRY_NOTES:{}}};
sandbox.globalThis=sandbox;
vm.runInNewContext(fs.readFileSync("country-online-notes-afghanistan-comprehensive.js","utf8"),sandbox,{filename:"country-online-notes-afghanistan-comprehensive.js",timeout:5000});
const af=sandbox.window.CBE_COUNTRY_NOTES.Afghanistan;
if(!af || !af.levels) throw new Error("Afghanistan notes data was not created");
const subjects=["Mathematics","Integrated Science","Biology","Chemistry","Physics"];
const totals=Object.fromEntries(subjects.map(s=>[s,0]));
let levels=0;
for(const level of Object.values(af.levels)){
 levels++;
 for(const subject of subjects){
  const entries=level[subject];
  if(Array.isArray(entries)) totals[subject]+=entries.length;
 }
}
const expected={Mathematics:48,"Integrated Science":12,Biology:18,Chemistry:18,Physics:18};
for(const [subject,count] of Object.entries(expected)){
 if(totals[subject]!==count) throw new Error(subject+" expected "+count+" units, found "+totals[subject]);
}
if(levels!==12) throw new Error("Expected 12 grade levels, found "+levels);
console.log(JSON.stringify({country:"Afghanistan",levels,totals,totalUnits:Object.values(totals).reduce((a,b)=>a+b,0)},null,2));
