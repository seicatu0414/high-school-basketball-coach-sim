import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createGame,advanceDays,scout,recruit,command,userSchool} from '../src/engine.js';
import {daysBetween} from '../src/random.js';
import {encodeSave,validateState} from '../src/save.js';
const out=path.resolve(process.argv[2]||'demo-saves');fs.mkdirSync(out,{recursive:true});
const s=createGame('test-coach','青葉高校');let id;
const advance=days=>advanceDays(s,days,{autoMatches:true,stopMilestones:false});
for(const candidate of scout(s)) {
  for(let n=0;n<3;n++) {
    recruit(s,candidate);
    if(s.players[candidate].recruiting.status==='内諾'){id=candidate;break;}
    if(s.players[candidate].recruiting.status==='辞退')break;
    advance(7);
  }
  if(id)break;
}
assert.ok(id,'Demo candidate did not accept');
advance(daysBetween(s.date,'2027-04-01'));
const team=userSchool(s),p=s.players[id];
command(s,'playerTraining',{id,menu:'three'});
team.starters[0]=id;team.starters=[...new Set(team.starters)];
while(team.starters.length<5)team.starters.push(team.roster.find(pid=>!team.starters.includes(pid)));
validateState(s);fs.writeFileSync(path.join(out,'01-new-recruit-2027.json'),encodeSave(s));
for(let year=2027;year<2030;year++) {
  if(!team.starters.includes(id)){team.starters[0]=id;}
  for(let month=4;month<=12;month++) {
    const target=`${year}-${String(month).padStart(2,'0')}-20`;
    if(target>s.date)advance(daysBetween(s.date,target));
    if(!s.players[id].injury) {
      if(!team.starters.includes(id))team.starters[0]=id;
      command(s,'scrimmage',{opponentId:'s1'});command(s,'matchFinish');
    }
  }
  advance(daysBetween(s.date,`${year+1}-04-01`));
}
validateState(s);fs.writeFileSync(path.join(out,'02-graduation-2030.json'),encodeSave(s));
const summary={name:p.name,id,entryYear:p.entryYear,graduationYear:p.graduationYear,games:p.career.games,points:p.career.points,minutes:Math.round(p.career.minutes),height:p.height.toFixed(1)};
fs.writeFileSync(path.join(out,'demo-summary.json'),JSON.stringify(summary,null,2));console.log(summary);
