import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import ts from 'typescript';
const require=createRequire(import.meta.url);
const asModule=source=>`data:text/javascript;base64,${Buffer.from(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.React}}).outputText).toString('base64')}`;
const catalogUrl=asModule(await readFile(new URL('../src/BB8BuddyCatalog.ts',import.meta.url),'utf8'));
const {buddyNames,buddyProfiles,buddyWikipedia,pickBuddy}=await import(catalogUrl);
const rulesSource=(await readFile(new URL('../src/BB8PlaydateRules.ts',import.meta.url),'utf8')).replace("'./BB8BuddyCatalog'",JSON.stringify(catalogUrl));
const {greetingFor,handshakeFor,ritualFor}=await import(asModule(rulesSource));
const modelSource=(await readFile(new URL('../src/BB8SpaceBuddyModels.tsx',import.meta.url),'utf8')).replace("import './BB8SpaceBuddies.css';",'');
const {SpaceBuddyAvatar}=await import(asModule(`import React from ${JSON.stringify(pathToFileURL(require.resolve('react')).href)};\n${modelSource}`));
const newIds=['sojourner','spirit','curiosity','philae','insight','huygens','vikram','pragyan','clippy','peanut'];
test('the newer buddies join the original three without replacing them',()=>{
 assert.equal(Object.keys(buddyNames).length,13);
 for(const id of ['percy','oppy','ginny',...newIds]) {assert.ok(buddyNames[id]);assert.ok(buddyProfiles[id].mission);}
 assert.equal(new Set(newIds.map(id=>buddyProfiles[id].mission)).size,10);
 assert.equal(buddyProfiles.clippy.kind,'paperclip');
 assert.equal(buddyNames.peanut,'Baby Mr. Peanut');
 assert.equal(buddyProfiles.peanut.kind,'peanut');
});
test('every buddy has a Wikipedia link',()=>{
 assert.deepEqual(Object.keys(buddyWikipedia).sort(),Object.keys(buddyNames).sort());
 for(const id of Object.keys(buddyNames)){
  assert.match(buddyWikipedia[id],/^https:\/\/en\.wikipedia\.org\/wiki\/[A-Za-z0-9_.()#-]+$/);
  assert.notEqual(buddyWikipedia[id],'https://en.wikipedia.org/wiki/');
 }
});
test('every buddy can visit automatically and the last visitor is not immediately repeated',()=>{
 for(const previous of [null,...Object.keys(buddyNames)]) {
  const seen=new Set();
  const slots=Object.keys(buddyNames).length-(previous?1:0);
  for(let i=0;i<slots;i++){const next=pickBuddy(previous,()=>(i+.5)/slots);assert.notEqual(next,previous);seen.add(next);}
  assert.equal(seen.size,slots);
 }
});
test('both droids have individual greetings, rituals, and beeps for every new buddy',()=>{
 for(const resident of ['bb8','bb9e'])for(const id of newIds){
  const greeting=greetingFor(resident,id),handshake=handshakeFor(resident,id),ritual=ritualFor(id);
  assert.ok(greeting.title.includes(buddyNames[id]));assert.ok(ritual.title.includes(buddyNames[id]));
  assert.ok(handshake.name.includes(buddyNames[id]));assert.ok(handshake.notes.every(note=>Number.isFinite(note)&&note>0));
  assert.ok(!greeting.detail.includes('Percy'));assert.ok(!ritual.detail.includes('Percy'));
 }
});
test('every newer buddy model renders awake and asleep without duplicate SVG identifiers',()=>{
 const drawings=new Set();
 for(const id of newIds){
  const awake=renderToStaticMarkup(React.createElement(SpaceBuddyAvatar,{id}));
  const asleep=renderToStaticMarkup(React.createElement(SpaceBuddyAvatar,{id,sleeping:true}));
  assert.match(awake,/<svg/);assert.match(awake,/role="img"/);assert.notEqual(awake,asleep);
  assert.ok(!awake.includes('NaN'));assert.ok(!awake.includes('undefined'));assert.ok(!awake.includes('id="'));
  if (id === 'clippy') {
   assert.match(awake, /M68 162V86/);
   assert.match(awake, /x="150" y="122"/);
   assert.match(awake, /M95 78q9 12 18 0/);
   assert.equal((awake.match(/#e7a090/g) || []).length, 2);
   assert.doesNotMatch(awake, /M84 50q12-10 18 2/);
   assert.doesNotMatch(asleep, /x="150" y="122"/);
   assert.doesNotMatch(asleep, /#e7a090/);
   assert.match(asleep, /M68 162V86/);
   assert.match(asleep, /M95 78q9 12 18 0/);
  }
  if (id === 'peanut') {
   assert.match(awake, /Baby Mr\. Peanut/);
   assert.match(awake, /#2c3c55/);
   assert.match(awake, /#2c4d6e/);
   assert.doesNotMatch(asleep, /#2c4d6e/);
   assert.match(asleep, /#2c3c55/);
  }
  drawings.add(awake);
 }
 assert.equal(drawings.size,10);
});
