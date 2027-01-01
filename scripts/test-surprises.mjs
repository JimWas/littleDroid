import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const asModule = source => `data:text/javascript;base64,${Buffer.from(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64')}`;
const catalog = asModule(await readFile(new URL('../src/BB8BuddyCatalog.ts',import.meta.url),'utf8'));
const rules = asModule((await readFile(new URL('../src/BB8PlaydateRules.ts',import.meta.url),'utf8')).replace("'./BB8BuddyCatalog'",JSON.stringify(catalog)));
const source = (await readFile(new URL('../src/BB8LittleActivities.ts',import.meta.url),'utf8')).replace("'./BB8PlaydateRules'",JSON.stringify(rules));
const {littleActivities,pickLittleActivity} = await import(asModule(source));
const awake = {sleeping:false,fullyCharged:false,hasBuddies:false,hasDroidFriend:false,hasKeepsakes:false};
function random(seed=123) {return () => {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};}
test('all twenty-four surprises have unique activity entries',()=>{
 const surprises=littleActivities.filter(item=>item.id.startsWith('surprise-'));
 assert.equal(surprises.length,24);assert.equal(new Set(littleActivities.map(item=>item.id)).size,littleActivities.length);
});
test('surprises remain occasional and awake-only',()=>{
 const rng=random();let surprises=0;
 for(let i=0;i<10000;i++) {const next=pickLittleActivity(null,rng,awake);if(next.id.startsWith('surprise-'))surprises++;assert.notEqual(next.id,'surprise-welcome-home');assert.ok(!['surprise-duet','surprise-quiet-kindness'].includes(next.id));}
 assert.ok(surprises>900 && surprises<1500,`${surprises} surprises out of 10000`);
 for(let i=0;i<1000;i++) assert.ok(!pickLittleActivity(null,rng,{...awake,sleeping:true}).id.startsWith('surprise-'));
});
test('both shared-only surprises can appear during a droid playdate',()=>{
 const rng=random();const seen=new Set();
 for(let i=0;i<10000;i++)seen.add(pickLittleActivity(null,rng,{...awake,hasDroidFriend:true}).id);
 assert.ok(seen.has('surprise-duet'));assert.ok(seen.has('surprise-quiet-kindness'));assert.ok(!seen.has('surprise-welcome-home'));
});
test('the same surprise is not selected twice in a row',()=>{
 const rng=random();let previous=null;
 for(let i=0;i<1000;i++){const next=pickLittleActivity(previous,rng,awake);assert.notEqual(next.id,previous?.id);previous=next;}
});

test('new surprises follow their prerequisites and become available after progress',()=>{
 const locked=new Set(),unlocked=new Set();const rng=random(87);
 for(let i=0;i<20000;i++){
  locked.add(pickLittleActivity(null,rng,awake).id);
  unlocked.add(pickLittleActivity(null,rng,{...awake,hasDroidFriend:true,hasBuddies:true,hasGarden:true,projectFinished:true}).id);
 }
 for(const id of ['surprise-moon-bloom','surprise-ship-launch','surprise-parade','surprise-backwards-concert','surprise-precious-repair']){
  assert.ok(!locked.has(id),`${id} must wait for its prerequisite`);
  assert.ok(unlocked.has(id),`${id} must be available after its prerequisite`);
 }
});

test('ambient and cowboy stories appear automatically, with buddy stories reserved for playdates',()=>{
 const rng=random(147),seen=new Set(),shared=new Set();
 for(let i=0;i<20000;i++) {
  seen.add(pickLittleActivity(null,rng,awake).id);
  shared.add(pickLittleActivity(null,rng,{...awake,hasDroidFriend:true}).id);
 }
 for(const item of littleActivities.filter(item=>item.id.startsWith('ambient-'))) assert.ok(seen.has(item.id),`${item.id} should unfold without a click`);
 assert.ok(!seen.has('playdate-watch-swap'));
 assert.ok(shared.has('playdate-watch-swap'));
 for(const id of ['cowboy-dressup','cowboy-quickdraw','cowboy-trail']) assert.ok(seen.has(id));
 for(const id of ['playdate-cowboy-duel','playdate-cowboy-trail']) { assert.ok(!seen.has(id)); assert.ok(shared.has(id)); }
 for(let i=0;i<500;i++) assert.ok(!pickLittleActivity(null,rng,{...awake,sleeping:true}).id.startsWith('ambient-'));
});

test('new shared moments stay on playdates, and solo moments stay with the right droid',()=>{
 const rng=random(311),solo=new Set(),nine=new Set(),shared=new Set();
 const sharedIds=['playdate-mirror','playdate-still','playdate-bolt','playdate-whisper','playdate-race','playdate-ceiling','playdate-lineup','playdate-tent','playdate-cookie','playdate-echo','playdate-picture','playdate-map','playdate-pillow','playdate-oil','playdate-string','playdate-flashlight','playdate-socks'];
 const bb8Ids=['bb8-antenna','bb8-rocks','bb8-bow','bb8-name','bb8-yarn','bb8-shades','bb8-mitten','bb8-ball','bb8-whisper','bb8-planet'];
 const bb9eIds=['bb9e-watch','bb9e-stack','bb9e-hello','bb9e-labels','bb9e-crumb','bb9e-notes','bb9e-button','bb9e-bookmark','bb9e-smudge','bb9e-crayons'];
 for(let i=0;i<20000;i++) {
  solo.add(pickLittleActivity(null,rng,{...awake,resident:'bb8'}).id);
  nine.add(pickLittleActivity(null,rng,{...awake,resident:'bb9e'}).id);
  shared.add(pickLittleActivity(null,rng,{...awake,hasDroidFriend:true,resident:'bb8'}).id);
 }
 for(const id of sharedIds) { assert.ok(!solo.has(id),`${id} needs the other droid`); assert.ok(!nine.has(id)); assert.ok(shared.has(id),`${id} should appear during a playdate`); }
 for(const id of bb8Ids) { assert.ok(solo.has(id),`${id} belongs to BB-8`); assert.ok(!nine.has(id)); assert.ok(!shared.has(id)); }
 for(const id of bb9eIds) { assert.ok(nine.has(id),`${id} belongs to BB-9E`); assert.ok(!solo.has(id)); assert.ok(!shared.has(id)); }
});

test('the new moon, bubble, teddy, mitten, lullaby, and boat moments are ordinary activities',()=>{
 const rng=random(419),solo=new Set(),nine=new Set(),shared=new Set();
 const ids=['one-crayon','runaway-bubble','passing-teddy','matching-mittens','two-note-lullaby','crooked-boat'];
 for(let i=0;i<20000;i++) {
  solo.add(pickLittleActivity(null,rng,{...awake,resident:'bb8'}).id);
  nine.add(pickLittleActivity(null,rng,{...awake,resident:'bb9e'}).id);
  shared.add(pickLittleActivity(null,rng,{...awake,hasDroidFriend:true,resident:'bb8'}).id);
 }
 for(const id of ids) {
  assert.ok(littleActivities.some(item=>item.id===id && !item.id.startsWith('playdate-')),`${id} is an ordinary activity`);
  assert.ok(solo.has(id),`${id} can happen for BB-8`);
  assert.ok(nine.has(id),`${id} can happen for BB-9E`);
  assert.ok(!shared.has(id),`${id} stays off the playdate list`);
 }
});

test('the six space and rocket moments are ordinary activities for both droids', async()=>{
 const rng=random(733),solo=new Set(),nine=new Set(),shared=new Set();
 const ids=['balloon-rocket','moon-buggy','mission-control','space-snack','moon-boots','galaxy-jar'];
 for(let i=0;i<20000;i++) {
  solo.add(pickLittleActivity(null,rng,{...awake,resident:'bb8'}).id);
  nine.add(pickLittleActivity(null,rng,{...awake,resident:'bb9e'}).id);
  shared.add(pickLittleActivity(null,rng,{...awake,hasDroidFriend:true,resident:'bb8'}).id);
 }
 const scenes=await readFile(new URL('../src/BB8SpaceActivities.tsx',import.meta.url),'utf8');
 for(const id of ids) {
  assert.ok(littleActivities.some(item=>item.id===id && !item.id.startsWith('playdate-')),`${id} is an ordinary activity`);
  assert.ok(solo.has(id),`${id} can happen for BB-8`);
  assert.ok(nine.has(id),`${id} can happen for BB-9E`);
  assert.ok(!shared.has(id),`${id} stays off the playdate list`);
  assert.ok(scenes.includes(`id === '${id}'`),`${id} has a scene`);
 }
 assert.ok(scenes.includes(`id === 'rocket-launch'`),'the existing rocket-launch activity now has a launch scene');
});

test('the six electronics repair moments are ordinary activities for both droids', async()=>{
 const rng=random(907),solo=new Set(),nine=new Set(),shared=new Set();
 const ids=['tiny-solder','laptop-checkup','battery-sort','loose-wire','led-board','keyboard-key'];
 for(let i=0;i<20000;i++) {
  solo.add(pickLittleActivity(null,rng,{...awake,resident:'bb8'}).id);
  nine.add(pickLittleActivity(null,rng,{...awake,resident:'bb9e'}).id);
  shared.add(pickLittleActivity(null,rng,{...awake,hasDroidFriend:true,resident:'bb8'}).id);
 }
 const scenes=await readFile(new URL('../src/BB8RepairActivities.tsx',import.meta.url),'utf8');
 for(const id of ids) {
  assert.ok(littleActivities.some(item=>item.id===id && !item.id.startsWith('playdate-')),`${id} is an ordinary activity`);
  assert.ok(solo.has(id),`${id} can happen for BB-8`);
  assert.ok(nine.has(id),`${id} can happen for BB-9E`);
  assert.ok(!shared.has(id),`${id} stays off the playdate list`);
  assert.ok(scenes.includes(`id === '${id}'`),`${id} has a scene`);
 }
});

test('the ten cooking moments are ordinary activities for both droids', async()=>{
 const rng=random(118),solo=new Set(),nine=new Set(),shared=new Set();
 const ids=['pancake-flip','jam-toast','measuring-cups','veggie-soup','cookie-cutters','lemonade-stand','pizza-night','birthday-cake','washing-berries','recipe-card'];
 for(let i=0;i<30000;i++) {
  solo.add(pickLittleActivity(null,rng,{...awake,resident:'bb8'}).id);
  nine.add(pickLittleActivity(null,rng,{...awake,resident:'bb9e'}).id);
  shared.add(pickLittleActivity(null,rng,{...awake,hasDroidFriend:true,resident:'bb8'}).id);
 }
 const scenes=await readFile(new URL('../src/BB8CookingActivities.tsx',import.meta.url),'utf8');
 for(const id of ids) {
  assert.ok(littleActivities.some(item=>item.id===id && !item.id.startsWith('playdate-')),`${id} is an ordinary activity`);
  assert.ok(solo.has(id),`${id} can happen for BB-8`);
  assert.ok(nine.has(id),`${id} can happen for BB-9E`);
  assert.ok(!shared.has(id),`${id} stays off the playdate list`);
  assert.ok(scenes.includes(`id === '${id}'`),`${id} has a scene`);
 }
});
