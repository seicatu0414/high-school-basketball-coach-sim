import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, command, advanceDays, scout, recruit, userSchool, pendingFixture } from '../src/engine.js';
import { createMatch, finishMatch, finalizeMatch, stepMatch, resumeMatch, substitute, timeout, setMatchTactics } from '../src/match.js';
import { gameView, playerView } from '../src/view.js';
import { encodeSave, decodeSave, validateState } from '../src/save.js';
import { createController } from '../src/controller.js';
import { matchSituation, watchDelay, DEFAULT_WATCH_SPEED } from '../src/match-presentation.js';
import { rankPositions, createPlayer, developDay, injure, available, bodyModifiers, effective } from '../src/players.js';
import { addDays, daysBetween, seedNumber } from '../src/random.js';
import { CONFIG, SKILLS, POSITION_PROFILES } from '../src/config.js';

const go = (s,days) => advanceDays(s,days,{autoMatches:true,stopMilestones:false});
const game = () => createGame('test-coach','テスト高校');

test('shot announcements match score changes and free throw outcomes',()=>{
  const seen=new Set();
  for(let n=0;n<8;n++) {
    const s=createGame(`announcements-${n}`);command(s,'scrimmage',{opponentId:'s1'});
    const m=s.activeMatch;
    while(!m.finished) {
      resumeMatch(m);const before=[...m.score];stepMatch(s,m);
      for(const e of m.log.filter(e=>e.elapsed===m.elapsed&&['basket','miss','freeThrow'].includes(e.type))) {
        seen.add(e.type);seen.add(`shot${e.shotPoints}`);
        assert.equal(m.score[e.side]-before[e.side],e.points);
        if(e.type==='freeThrow') {
          assert.equal(e.points,(e.made?e.shotPoints:0)+e.freeThrows.filter(Boolean).length);
          assert.equal(e.freeThrows.length,e.made?1:e.shotPoints);
          assert.match(e.text,/1本目(成功|失敗)/);
        }
        const view=gameView(s).match,presentation=matchSituation(view);
        assert.equal(presentation.result.type,e.type);
        assert.ok(watchDelay(view,DEFAULT_WATCH_SPEED)>=3200);
        assert.equal(watchDelay(view,120),120);
      }
    }
  }
  for(const k of ['basket','miss','freeThrow','shot2','shot3'])assert.ok(seen.has(k));
});

test('true potential clusters near 2.4 stars and high ceilings are rare',()=>{
  const s={rng:seedNumber('potential-population'),nextId:1,date:'2026-04-01'};
  const bins=Array(12).fill(0);let sum=0,high=0;
  for(let i=0;i<10000;i++) {
    const p=createPlayer(s),stars=p.hidden.potential/20;
    assert.ok(stars>=.5&&stars<=5);sum+=stars;if(stars>=4)high++;
    bins[Math.min(11,Math.max(0,Math.floor((stars-.2)/.4)))]++;
  }
  assert.ok(Math.abs(sum/10000-2.4)<.04);
  assert.equal(bins.indexOf(Math.max(...bins)),5,'2.2–2.6 is the most common band');
  assert.ok(high>20&&high<200,'4+ stars remain possible but below 2%');
});

test('initial teams and scout cohorts include wings and bigs across seeds',()=>{
  const counts=()=>({PG:0,SG:0,SF:0,PF:0,C:0});const teams=counts(),prospects=counts();
  for(let seed=0;seed<40;seed++) {
    const s=createGame(`positions-${seed}`);
    for(const id of userSchool(s).roster)teams[s.players[id].position]++;
    for(const id of s.cohort)prospects[s.players[id].position]++;
  }
  for(const distribution of [teams,prospects]) {
    const total=Object.values(distribution).reduce((a,b)=>a+b,0);
    for(const count of Object.values(distribution))assert.ok(count/total>.01&&count/total<.6);
  }
});
test('roles follow current skill and decision profiles, not height alone or Potential',()=>{
  const s=game(),base=s.players[userSchool(s).roster[0]];
  for(const [role,profile] of Object.entries(POSITION_PROFILES)) {
    const p=structuredClone(base);p.height=178;p.weight=70;
    for(const k of Object.keys(p.hidden.abilities))p.hidden.abilities[k]=15;
    for(const k of Object.keys(p.hidden.decisions))p.hidden.decisions[k]=15;
    for(const k of Object.keys(profile.skills))p.hidden.abilities[k]=90;
    for(const k of Object.keys(profile.decisions))p.hidden.decisions[k]=90;
    assert.equal(rankPositions(p)[0].position,role);
    const before=rankPositions(p);p.hidden.potential=99;assert.deepEqual(rankPositions(p),before);
    if(role==='PG'){p.height=192;assert.equal(rankPositions(p)[0].position,'PG');}
  }
  const p=structuredClone(base);
  for(const k of Object.keys(p.hidden.abilities))p.hidden.abilities[k]=50;
  for(const k of Object.keys(p.hidden.decisions))p.hidden.decisions[k]=50;
  p.height=165;assert.equal(rankPositions(p)[0].position,'PG');
  p.height=195;p.weight=85;assert.equal(rankPositions(p)[0].position,'C');
  for(const player of Object.values(s.players)) {
    const ranks=rankPositions(player);assert.equal(player.position,ranks[0].position);
    assert.equal(player.secondary,ranks[1].position);assert.notEqual(player.position,player.secondary);
  }
});
test('fixed seed reproduces world, scouting and match outcomes',()=>{
  const a=game(),b=game();
  for(const s of [a,b]){scout(s);go(s,14);command(s,'scrimmage',{opponentId:'s2'});command(s,'matchFinish');}
  assert.deepEqual(a,b);
  assert.notDeepEqual(createGame('different').players,a.players);
});
test('presented API exposes estimates but never hidden abilities or future truth',()=>{
  const s=game();scout(s);const view=gameView(s);
  for(const p of [...view.roster,...view.candidates]) {
    assert.equal(p.hidden,undefined);assert.equal(p.potential,undefined);assert.equal(p.heightCeiling,undefined);
    assert.ok(p.report.estimates.three.includes('〜'));
    assert.equal(p.report.potential.length,2);
  }
  const json=JSON.stringify(view);
  for(const forbidden of ['"hidden"','"growthCurve"','"heightCeiling"','"naturalWeightRange"','"affinities"','"growthSpeed"'])assert.ok(!json.includes(forbidden),forbidden);
  assert.match(view.roster[0].report.estimates.three,/^(G\+?|[FEDCBA][+-]?)〜/);
});
test('training choices cause different growth, fatigue and body outcomes',()=>{
  const shooting=game(),physical=game(),rest=game();
  command(shooting,'training',{menu:'three',intensity:'normal'});
  command(physical,'training',{menu:'physical',intensity:'normal'});
  command(rest,'training',{menu:'rest',intensity:'normal'});
  const id=userSchool(shooting).roster[0];
  const initial=shooting.players[id].hidden.abilities.three;
  go(shooting,50);go(physical,50);go(rest,50);
  assert.ok(shooting.players[id].hidden.abilities.three>physical.players[id].hidden.abilities.three+.5);
  assert.ok(physical.players[id].hidden.abilities.strength>shooting.players[id].hidden.abilities.strength+.5);
  assert.ok(physical.players[id].weight>shooting.players[id].weight);
  assert.equal(rest.players[id].hidden.abilities.three,initial);
  assert.ok(shooting.players[id].hidden.abilities.three>initial);
});
test('individual training overrides team focus and condition stays separate',()=>{
  const s=game(),school=userSchool(s),id=school.roster[0],p=s.players[id];
  command(s,'training',{menu:'three',intensity:'hard'});command(s,'playerTraining',{id,menu:'rest'});
  p.fatigue=50;const before=p.hidden.abilities.three;
  go(s,10);assert.equal(p.hidden.abilities.three,before);assert.equal(p.fatigue,0);
  const report=structuredClone(p.observations.at(-1));p.condition=4;const good=effective(p,'three');p.condition=0;
  assert.ok(good>effective(p,'three'));assert.deepEqual(p.observations.at(-1),report);
});
test('scouting has two monthly actions and cannot manufacture extra recruits',()=>{
  const s=game(),school=userSchool(s),cohort=[...s.cohort];
  const ids=scout(s);assert.equal(ids.length,4);assert.deepEqual(s.cohort,cohort);
  const observed=s.players[ids[0]].observations.length;
  scout(s,'local',ids[0]);assert.equal(s.players[ids[0]].observations.length,observed+1);
  assert.throws(()=>scout(s),/視察枠/);go(s,30);assert.equal(s.scouting.tokens,2);
  assert.equal(school.recruitCap,Math.min(Math.floor(6/2),Math.floor(school.plannedIncoming/2)));
  school.commitments=ids.slice(0,school.recruitCap);assert.throws(()=>recruit(s,ids.at(-1)),/満員/);
});
test('expired leads preserve candidate identity and do not consume a regular action',()=>{
  const s=game(),id=s.cohort[0];
  s.scouting.leads.push({id:'lead-a',playerId:id,source:'OB',date:s.date,expires:addDays(s.date,7),used:false});
  scout(s,'local',null,'lead-a');assert.equal(s.scouting.tokens,2);assert.equal(s.players[id].recruiting.discovered,true);
  const hidden=structuredClone(s.players[id].hidden);
  s.scouting.leads.push({id:'expired',playerId:id,source:'OB',date:s.date,expires:addDays(s.date,-1),used:false});
  assert.throws(()=>scout(s,'local',null,'expired'),/期限切れ/);assert.deepEqual(s.players[id].hidden,hidden);
});
test('recruiting cooldown is enforced and contact decisions persist',()=>{
  const s=game(),ids=scout(s),id=ids[0];recruit(s,id);
  assert.equal(s.players[id].recruiting.contacts,1);assert.throws(()=>recruit(s,id),/7日/);
  go(s,7);recruit(s,id);assert.equal(s.players[id].recruiting.contacts,2);
  assert.ok(s.players[id].history.some(e=>e.type==='recruiting'));
});
test('lineup selection rejects duplicates, injured players and other schools',()=>{
  const s=game(),t=userSchool(s),ids=t.roster.slice(0,5);
  assert.throws(()=>command(s,'starters',{ids:[ids[0],ids[0],...ids.slice(2)]}),/異なる5名/);
  assert.throws(()=>command(s,'starters',{ids:[s.schools[1].roster[0],...ids.slice(1)]}),/異なる5名/);
  injure(s,s.players[ids[0]]);assert.throws(()=>command(s,'starters',{ids}),/異なる5名/);
  s.players[ids[0]].injury.phase='restricted';command(s,'restricted',{id:ids[0]});command(s,'starters',{ids});
  assert.deepEqual(t.starters,ids);
});
test('injury progresses through rehab and restricted return before recovery',()=>{
  const s=game(),school=userSchool(s),p=s.players[school.roster[0]];p.training='rest';injure(s,p);
  assert.equal(available(p),false);const phases=new Set([p.injury.phase]);
  for(let i=0;i<100&&p.injury;i++){s.date=addDays(s.date,1);developDay(s,p,school);if(p.injury)phases.add(p.injury.phase);}
  assert.deepEqual(phases,new Set(['treatment','rehab','restricted']));assert.equal(p.injury,null);assert.equal(available(p),true);
  assert.ok(p.history.some(h=>h.text==='完全復帰'));
});
test('weight modifies effective movement and contact without changing base abilities',()=>{
  const s=game(),p=s.players[userSchool(s).roster[0]],base=structuredClone(p.hidden.abilities);
  p.weight=130;const heavy=bodyModifiers(p);p.weight=40;const light=bodyModifiers(p);
  assert.ok(heavy.speed<light.speed&&heavy.contact>light.contact);
  assert.ok(heavy.acceleration>=.94&&light.speed<=1.03);assert.deepEqual(p.hidden.abilities,base);
});
test('180-zone match coordinates, ten players and PnR stages are authoritative',()=>{
  const s=game();userSchool(s).tactics.offense='pnr';
  const m=createMatch(s,'s0','s1');m.possession=0;resumeMatch(m);
  for(let i=0;i<70&&!m.finished;i++) {
    stepMatch(s,m);assert.equal(Object.keys(m.spatial).length,10);
    for(const sp of Object.values(m.spatial))for(const z of [sp.zone,sp.target])assert.ok(Number.isInteger(z)&&z>=0&&z<180);
  }
  assert.ok(m.log.some(e=>e.type==='screenApproach'));assert.ok(m.log.some(e=>e.type==='screenSet'||e.type==='screenMiss'));assert.ok(m.log.some(e=>e.type==='roll'));
  assert.ok(m.reactions.every(r=>r.playerId&&r.duration>0));
});
test('playing time sums to five players per team and bench earns no experience',()=>{
  const s=game(),team=userSchool(s),m=createMatch(s,'s0','s1');
  const bench=team.roster.find(id=>!m.lineups[0].includes(id));const before=structuredClone(s.players[bench].hidden.abilities);
  finishMatch(s,m);finalizeMatch(s,m);
  for(const sid of m.schoolIds) {
    const seconds=s.schools.find(t=>t.id===sid).roster.reduce((sum,id)=>sum+m.stats[id].seconds,0);
    assert.equal(seconds,m.elapsed*5);
  }
  assert.equal(m.stats[bench].seconds,0);assert.deepEqual(s.players[bench].hidden.abilities,before);
  assert.ok(m.score[0]>0&&m.score[1]>0);assert.notEqual(m.score[0],m.score[1]);
  for(let side=0;side<2;side++)assert.equal(m.score[side],s.schools.find(t=>t.id===m.schoolIds[side]).roster.reduce((sum,id)=>sum+m.stats[id].points,0));
});
test('both teams keep second-half attacking baskets throughout overtime',()=>{
  for(const side of [0,1]) {
    const targets=[];
    for(const quarter of [1,2,3,4,5,6]) {
      const s=game(),m=createMatch(s,'s0','s1');
      m.quarter=quarter;m.possession=side;resumeMatch(m);stepMatch(s,m);
      targets.push(m.lineups[side].map(id=>m.spatial[id].target%15));
    }
    assert.deepEqual(targets[0],targets[1]);
    assert.notDeepEqual(targets[1],targets[2]);
    for(const i of [3,4,5])assert.deepEqual(targets[i],targets[2]);
    assert.ok(targets[4].every(x=>side===0?x<7:x>7));
  }
});
test('substitution and timeout change the live match, with legal intervention checks',()=>{
  const s=game(),m=createMatch(s,'s0','s1'),out=m.lineups[0][0],incoming=userSchool(s).roster.find(id=>!m.lineups[0].includes(id));
  substitute(s,m,out,incoming);assert.ok(m.lineups[0].includes(incoming));assert.ok(!m.spatial[out]);
  setMatchTactics(m,0,'three','zone23');assert.equal(m.tactics[0].offense,'three');
  resumeMatch(m);stepMatch(s,m);assert.throws(()=>setMatchTactics(m,0,'pnr','man'),/休憩/);
  assert.throws(()=>substitute(s,m,incoming,out),/境界/);
  timeout(m);assert.equal(m.timeouts[0],4);assert.ok(m.break);setMatchTactics(m,0,'pnr','zone32');assert.equal(m.tactics[0].defense,'zone32');
});
test('different offensive tactics cause different shot selection',()=>{
  const a=game(),b=game();
  userSchool(a).tactics.offense='three';userSchool(b).tactics.offense='inside';
  const ma=createMatch(a,'s0','s1'),mb=createMatch(b,'s0','s1');finishMatch(a,ma);finishMatch(b,mb);
  const threes=(s,m)=>userSchool(s).roster.reduce((sum,id)=>sum+m.stats[id].tpa,0);
  assert.ok(threes(a,ma)>threes(b,mb)+5);
});
test('a timeout substitution during PnR does not retain a benched action participant',()=>{
  const s=game();userSchool(s).tactics.offense='pnr';const m=createMatch(s,'s0','s1');m.possession=0;resumeMatch(m);
  stepMatch(s,m);stepMatch(s,m);assert.equal(m.phase,'screen');
  const out=m.action.screener,incoming=userSchool(s).roster.find(id=>!m.lineups[0].includes(id));
  timeout(m);substitute(s,m,out,incoming);assert.ok(!m.spatial[out]);
  finishMatch(s,m);assert.ok(m.finished);assert.notEqual(m.score[0],m.score[1]);
});
test('visible stepping, instant completion and mid-match save/load share one simulation',()=>{
  const a=game();command(a,'scrimmage',{opponentId:'s3'});command(a,'matchResume');
  for(let i=0;i<61;i++)command(a,'matchStep');
  const b=decodeSave(encodeSave(a));
  command(a,'matchFinish');
  while(!b.activeMatch.finished){command(b,'matchResume');command(b,'matchStep');}
  assert.deepEqual(a,b);
});
test('save rejects damaged payload, unsupported version and invalid roster before replacing play',()=>{
  const s=game(),text=encodeSave(s);assert.deepEqual(decodeSave(text),s);
  assert.throws(()=>decodeSave(text.replace('aoba-coach-save','other')),/このゲーム/);
  const broken=JSON.parse(text);broken.payload+=' ';assert.throws(()=>decodeSave(JSON.stringify(broken)),/チェックサム/);
  const invalid=structuredClone(s);invalid.schools[0].roster.push('missing');assert.throws(()=>decodeSave(encodeSave(invalid)),/所属選手/);
  const future=JSON.parse(text);future.version=999;assert.throws(()=>decodeSave(JSON.stringify(future)),/このゲーム/);
  const store=new Map(),controller=createController({getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)});
  controller.start('stable','保存高校');const before=controller.view();assert.throws(()=>controller.load('garbage'));assert.deepEqual(controller.view(),before);
});
test('unavailable or rejecting browser storage fails save but preserves JSON backup',()=>{
  for(const storage of [null,undefined,{getItem(){throw Error('denied');},setItem(){throw Error('quota');}}]) {
    const controller=createController(storage);controller.start('backup','保存高校');
    const before=controller.view();
    assert.equal(controller.hasSaved(),false);
    assert.throws(()=>controller.save());
    assert.deepEqual(controller.view(),before);
    const restored=createController(null);restored.load(controller.export());
    assert.deepEqual(restored.view(),before);
  }
  const values=new Map(),controller=createController({getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)});
  controller.start('persist','保存高校');const data=controller.save();
  assert.equal(controller.hasSaved(),true);assert.equal([...values.values()][0],data);
  assert.deepEqual(controller.load(),controller.view());
});
test('date skipping stops at official fixtures and cannot silently bypass them',()=>{
  const s=game();advanceDays(s,100);assert.equal(s.date,'2026-06-01');assert.ok(pendingFixture(s));
  const frozen=s.date;advanceDays(s,30);assert.equal(s.date,frozen);
  command(s,'scheduledMatch');assert.throws(()=>advanceDays(s,1),/試合を終了/);command(s,'matchFinish');advanceDays(s,1);assert.equal(s.date,'2026-06-02');
});
test('four continuous years take a scouted junior through enrollment and graduation',()=>{
  const s=game(),ids=scout(s);let recruited=null;
  // Use real recruitment commands and weekly cooldowns, not a synthetic enrollment fixture.
  for(const id of ids) {
    for(let n=0;n<3;n++) {
      recruit(s,id);
      if(s.players[id].recruiting.status==='内諾'){recruited=id;break;}
      if(s.players[id].recruiting.status==='辞退')break;
      go(s,7);
    }
    if(recruited)break;
  }
  assert.ok(recruited,'At least one of four prospects accepts this fixed seed');
  const portrait=s.players[recruited].portraitSeed,name=s.players[recruited].name;
  for(let year=2027;year<=2030;year++) {
    go(s,daysBetween(s.date,`${year}-04-01`));
    validateState(s);assert.ok(userSchool(s).roster.length>=CONFIG.rosterFloor);
    for(const t of s.schools)assert.ok(t.roster.every(id=>s.players[id].grade>=1&&s.players[id].grade<=3));
    assert.ok(s.tournaments.filter(t=>t.season===year-1&&t.level==='district').every(t=>t.winner));
    if(year===2027){assert.equal(s.players[recruited].grade,1);assert.equal(s.players[recruited].stage,'highSchool');assert.ok(userSchool(s).roster.includes(recruited));}
    if(year===2028)assert.equal(s.players[recruited].grade,2);
    if(year===2029)assert.equal(s.players[recruited].grade,3);
  }
  const p=s.players[recruited];assert.equal(p.stage,'alumni');assert.equal(p.graduationYear,2030);
  assert.equal(p.portraitSeed,portrait);assert.equal(p.name,name);assert.ok(s.alumni.some(a=>a.id===recruited));
  for(const type of ['scouting','recruiting','enrollment','graduation'])assert.ok(p.history.some(h=>h.type===type),type);
  assert.ok(p.measurements.length>=35);assert.ok(s.managerHistory.length>=1);
  assert.deepEqual(decodeSave(encodeSave(s)),s);
});
test('calendar handles leap day and milestones without a fourth grade',()=>{
  assert.equal(addDays('2028-02-28',1),'2028-02-29');assert.equal(addDays('2028-02-29',1),'2028-03-01');
  const s=game();go(s,daysBetween(s.date,'2027-03-24'));advanceDays(s,30);
  assert.equal(s.date,'2027-03-25');assert.ok(userSchool(s).roster.every(id=>s.players[id].grade<3));
  advanceDays(s,30);assert.equal(s.date,'2027-04-01');assert.ok(userSchool(s).roster.every(id=>s.players[id].grade<=3));
});
