// Explicit allow-list boundary. No UI component receives a Player or World object.
import { CONDITIONS, TRAINING, DESTINATIONS } from './config.js';
import { available } from './players.js';
import { userSchool, pendingFixture } from './engine.js';
import { daysBetween } from './random.js';
const copy = value => structuredClone(value);
export function playerView(p) {
  const r=p.observations.at(-1);
  return {
    id:p.id,name:p.name,stage:p.stage,grade:p.grade,position:p.position,secondary:p.secondary,
    hand:p.hand,region:p.region,previousTeam:p.previousTeam,schoolId:p.schoolId,
    height:+p.height.toFixed(1),weight:+p.weight.toFixed(1),portraitSeed:p.portraitSeed,
    entryYear:p.entryYear,graduationYear:p.graduationYear||null,destination:p.destination||null,entryRoute:p.entryRoute||'在校生',
    condition:CONDITIONS[p.condition],fatigue:Math.round(p.fatigue),available:available(p),allowRestricted:p.allowRestricted,
    injury:p.injury?{phase:p.injury.phase,bodyPart:p.injury.bodyPart,severity:p.injury.severity,
      estimate:`あと約${Math.max(1,Math.round(p.injury.remaining)-2)}〜${Math.round(p.injury.remaining)+4}日`}:null,
    training:p.training,report:r?copy(r):null,reports:copy(p.observations),measurements:copy(p.measurements),
    history:copy(p.history),appearances:copy(p.appearances),career:copy(p.career),
    recruiting:{discovered:p.recruiting.discovered,status:p.recruiting.status,observations:p.recruiting.observations,
      interest:p.recruiting.interest>=75?'高い':p.recruiting.interest>=45?'関心あり':'まだ低い',
      source:p.recruiting.source||null,lastObserved:p.recruiting.lastObserved||null,lastContact:p.recruiting.lastContact||null,
      contacts:p.recruiting.contacts,shortlisted:p.recruiting.shortlisted,needsReobservation:p.recruiting.needsReobservation},
  };
}
export function matchView(s) {
  const m=s.activeMatch;if(!m)return null;
  return {
    id:m.id,competition:m.competition,date:m.date,quarter:m.quarter,elapsed:m.elapsed,
    userSide:m.schoolIds.indexOf(s.userSchoolId),attacksRight:[m.quarter<3,m.quarter>=3],
    secondsLeft:m.periodEnd-m.elapsed,shotClock:m.shotClock,score:[...m.score],possession:m.possession,
    phase:m.phase,ball:m.ball,break:m.break,breakReason:m.breakReason,finished:m.finished,
    timeouts:[...m.timeouts],tactics:copy(m.tactics),lineups:copy(m.lineups),
    schools:m.schoolIds.map(id=>({id,name:s.schools.find(t=>t.id===id).name})),
    players:m.schoolIds.flatMap(sid=>s.schools.find(t=>t.id===sid).roster.map((id,i)=>{
      const p=s.players[id];return {id,name:p.name,number:i+4,schoolId:p.schoolId,position:p.position,
        fatigue:Math.round(p.fatigue),available:available(p),injury:p.injury?.phase||null,
        stats:copy(m.stats[id]),spatial:m.spatial[id]?copy(m.spatial[id]):null};
    })),reactions:copy(m.reactions),log:copy(m.log),canSubstitute:!m.finished&&(m.break||m.phase==='outlet'),
  };
}
export function gameView(s) {
  const school=userSchool(s),next=pendingFixture(s);
  const roster=school.roster.map(id=>playerView(s.players[id]));
  const candidates=s.cohort.map(id=>s.players[id]).filter(p=>p.recruiting.discovered).map(playerView);
  const alumni=s.alumni.map(a=>playerView(s.players[a.id]));
  const rivals=Object.values(s.players).filter(p=>p.recruiting.discovered&&p.schoolId!==school.id&&!s.cohort.includes(p.id)&&!s.alumni.some(a=>a.id===p.id)).map(playerView);
  const fixtures=s.fixtures.filter(f=>f.home===school.id||f.away===school.id).map(f=>({...f,opponent:s.schools.find(t=>t.id===(f.home===school.id?f.away:f.home)).name}));
  const results=s.results.filter(r=>r.schoolIds.includes(school.id)).map(r=>({...copy(r),teams:r.schoolIds.map(id=>s.schools.find(t=>t.id===id).name)}));
  return {
    version:s.version,seed:s.seed,date:s.date,season:s.season,message:s.message,
    school:{id:school.id,name:school.name,reputation:school.reputation<35?'地区の挑戦者':school.reputation<55?'県内で注目':'地域の有力校',
      training:copy(school.training),trainingName:TRAINING[school.training.menu].name,tactics:copy(school.tactics),
      familiarity:Object.fromEntries(Object.entries(school.familiarity).map(([k,v])=>[k,v<.4?'導入中':v<.75?'理解が進む':'習熟'])),
      quality:school.quality<2.5?'標準':'経験豊富',network:school.network===1?'地区・県内練習試合':'県大会まで',
      plannedIncoming:school.plannedIncoming,recruitCap:school.recruitCap,committed:school.commitments.length,starters:[...school.starters]},
    roster,candidates,alumni,rivals,managers:copy(s.managers),managerHistory:copy(s.managerHistory),
    events:copy(s.events.slice(-120)),history:copy(s.history),fixtures,results,
    nextFixture:next?{id:next.id,competition:next.competition,round:next.round}:null,
    scouting:{tokens:s.scouting.tokens,used:s.scouting.used,lastResult:copy(s.scouting.lastResult),
      destinations:Object.entries(DESTINATIONS).filter(([key])=>key!=='prefecture'||school.network>=2).map(([id,v])=>({id,...v})),
      leads:s.scouting.leads.map(l=>({...copy(l),daysLeft:daysBetween(s.date,l.expires)})).sort((a,b)=>a.expires.localeCompare(b.expires))},
    opponents:s.schools.filter(t=>t.id!==school.id).map(t=>({id:t.id,name:t.name})),
    scrimmageWait:s.lastScrimmage?Math.max(0,7-daysBetween(s.lastScrimmage,s.date)):0,
    tournaments:s.tournaments.map(t=>({id:t.id,name:t.name,season:t.season,level:t.level,winner:t.winner?s.schools.find(x=>x.id===t.winner).name:null,
      rounds:s.fixtures.filter(f=>f.tournamentId===t.id).map(f=>({date:f.date,round:f.round,teams:[f.home,f.away].map(id=>s.schools.find(t=>t.id===id).name),
        score:s.results.find(r=>r.id===f.resultId)?.score||null,winner:f.winner?s.schools.find(t=>t.id===f.winner).name:null}))})),
    match:matchView(s),
  };
}
