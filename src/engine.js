import { CONFIG, SCHOOL_NAMES, TRAINING, OFFENSE, DEFENSE, DESTINATIONS, POSITIONS } from './config.js';
import { random, integer, pick, shuffled, seedNumber, clamp, addDays, academicYear, yearOf, daysBetween } from './random.js';
import { createPlayer, record, measure, observe, developDay, available } from './players.js';
import { createMatch, autoLineup, finishMatch, finalizeMatch, resumeMatch, stepMatch, timeout, substitute, setMatchTactics } from './match.js';

export function createGame(seed='aoba-2026',schoolName='青葉高校') {
  const s={version:CONFIG.version,seed:String(seed),rng:seedNumber(seed),nextId:1,date:`${CONFIG.startYear}-04-01`,
    season:CONFIG.startYear,userSchoolId:'s0',players:{},schools:[],cohort:[],scouting:{tokens:2,used:0,leads:[],lastResult:null},
    events:[],history:[],alumni:[],managerHistory:[],managers:[],tournaments:[],fixtures:[],results:[],activeMatch:null,
    lastScrimmage:null,message:'監督に就任しました。まずは部員を確認し、練習と次年度のスカウトを始めましょう。'};
  SCHOOL_NAMES.forEach((name,i)=>{
    const school={id:`s${i}`,name:i===0?String(schoolName).trim().slice(0,30)||name:name,tier:i<8?'regional':'external',
      roster:[],starters:[],reputation:i===0?30:integer(s,20,70),quality:i===0?2:integer(s,1,3),network:i===0?1:2,
      training:{menu:i===0?'balanced':pick(s,Object.keys(TRAINING).filter(k=>k!=='rest')),intensity:'normal'},
      tactics:{offense:i===0?'balanced':pick(s,Object.keys(OFFENSE)),defense:i===0?'man':pick(s,Object.keys(DEFENSE))},
      familiarity:Object.fromEntries([...Object.keys(OFFENSE),...Object.keys(DEFENSE)].map(k=>[k,.30])),
      plannedIncoming:5,recruitCap:2,commitments:[]};
    school.familiarity[school.tactics.offense]=.65;school.familiarity[school.tactics.defense]=.65;
    s.schools.push(school);
    for(let grade=1;grade<=3;grade++)for(let n=0;n<CONFIG.initialPerGrade;n++) {
      const p=createPlayer(s,{stage:'highSchool',grade,schoolId:school.id,entryYear:s.season-grade+1});
      s.players[p.id]=p;school.roster.push(p.id);
      record(p,`${p.entryYear}-04-01`,`${school.name}に入部。`,'enrollment');
      if(i===0){measure(s,p);observe(s,p,'就任時の部内観察',3);}
    }
    school.starters=autoLineup(s,school);
  });
  s.managers=[{id:`manager${s.nextId++}`,name:'小野 春',grade:2,entryYear:s.season-1}];
  beginRecruitingCycle(s);scheduleSeason(s);
  event(s,'新しい監督として就任。3年間をつなぐチームづくりが始まる。','season');
  return s;
}
export const userSchool = s => s.schools.find(t=>t.id===s.userSchoolId);
export function event(s,text,type='event',playerId=null) {s.events.push({date:s.date,text,type,playerId});}
function beginRecruitingCycle(s) {
  s.cohort=[];
  for(let i=0;i<CONFIG.cohortSize;i++) {
    const p=createPlayer(s);s.players[p.id]=p;s.cohort.push(p.id);
  }
  for(const school of s.schools) {
    const outgoing=school.roster.filter(id=>s.players[id].grade===3).length;
    school.plannedIncoming=clamp(outgoing+integer(s,-1,1),4,CONFIG.normalIncomingMax);
    school.recruitCap=Math.min(Math.floor(CONFIG.normalIncomingMax/2),Math.floor(school.plannedIncoming/2));
    school.commitments=[];
  }
  s.scouting={tokens:CONFIG.scoutActionsPerMonth,used:0,leads:[],lastResult:null};
}
function scheduleSeason(s) {
  const year=s.season;
  s.tournaments.push({id:`district-${year}`,name:'夏季・地区大会',level:'district',season:year,round:0,
    entrants:shuffled(s,s.schools.filter(t=>t.tier==='regional').map(t=>t.id)),dates:[`${year}-06-01`,`${year}-06-08`,`${year}-06-15`],winner:null});
  s.tournaments.push({id:`autumn-${year}`,name:'秋季・地区大会',level:'autumn',season:year,round:0,
    entrants:shuffled(s,s.schools.filter(t=>t.tier==='regional').map(t=>t.id)),dates:[`${year}-11-01`,`${year}-11-08`,`${year}-11-15`],winner:null});
  for(const t of s.tournaments.filter(t=>t.season===year))scheduleRound(s,t);
}
function scheduleRound(s,t) {
  for(let i=0;i<t.entrants.length;i+=2)s.fixtures.push({id:`f${s.nextId++}`,date:t.dates[t.round],tournamentId:t.id,
    competition:t.name,round:t.entrants.length===2?'決勝':t.entrants.length===4?'準決勝':'1回戦',home:t.entrants[i],away:t.entrants[i+1],status:'scheduled',winner:null});
}
export const pendingFixture = s => s.fixtures.find(f=>f.status==='scheduled'&&f.date<=s.date&&(f.home===s.userSchoolId||f.away===s.userSchoolId));
function resolveTournament(s,fixture) {
  if(!fixture.tournamentId)return;
  const t=s.tournaments.find(t=>t.id===fixture.tournamentId);
  const round=s.fixtures.filter(f=>f.tournamentId===t.id&&f.date===fixture.date);
  if(round.some(f=>f.status!=='finished'))return;
  const winners=round.map(f=>f.winner);
  if(winners.length>1) {t.round++;t.entrants=winners;scheduleRound(s,t);return;}
  t.winner=winners[0];
  const winner=s.schools.find(team=>team.id===t.winner);
  s.history.push({date:s.date,season:t.season,type:'tournament',text:`${t.name} 優勝：${winner.name}`,schoolId:winner.id});
  if(t.winner===s.userSchoolId) {event(s,`${t.name}で優勝！次の舞台へ。`,'trophy');winner.reputation=clamp(winner.reputation+5,0,100);}
  const nextLevel=t.level==='district'?'prefecture':t.level==='prefecture'?'national':null;
  if(nextLevel) {
    const external=nextLevel==='prefecture'?['s8','s9','s10']:['s11','s12','s13'];
    const next={id:`${nextLevel}-${t.season}`,name:nextLevel==='prefecture'?'夏季・県大会':'全国招待大会',level:nextLevel,season:t.season,round:0,
      entrants:shuffled(s,[t.winner,...external]),dates:nextLevel==='prefecture'?[`${t.season}-07-05`,`${t.season}-07-12`]:[`${t.season}-08-05`,`${t.season}-08-12`],winner:null};
    s.tournaments.push(next);scheduleRound(s,next);
  }
}
function archiveResult(s,m) {
  finalizeMatch(s,m);
  const winner=m.score[0]>m.score[1]?m.schoolIds[0]:m.schoolIds[1];
  const isUser=m.schoolIds.includes(s.userSchoolId);
  const result={id:m.id,date:m.date,competition:m.competition,schoolIds:m.schoolIds,score:m.score,winner,seed:m.seed,
    stats:isUser?Object.values(m.stats).filter(st=>st.seconds>0).map(st=>({...st,name:s.players[st.id].name,schoolId:s.players[st.id].schoolId,minutes:+(st.seconds/60).toFixed(1)})):[],
    log:isUser?m.log.slice(-50):[],forfeit:!!m.forfeit};
  s.results.push(result);
  if(isUser) {
    const side=m.schoolIds.indexOf(s.userSchoolId),opponent=s.schools.find(t=>t.id===m.schoolIds[1-side]);
    event(s,`${m.competition}：${opponent.name}に ${m.score[side]}–${m.score[1-side]} で${winner===s.userSchoolId?'勝利':'敗戦'}。`,'match');
    const team=userSchool(s);team.reputation=clamp(team.reputation+(winner===s.userSchoolId?1.3:-.5),0,100);
  }
  const f=s.fixtures.find(f=>f.id===m.fixtureId);
  if(f){f.status='finished';f.winner=winner;f.resultId=m.id;resolveTournament(s,f);}
}
function runFixture(s,f,visible=false) {
  // The user's school occupies side 0 so controls and score have a stable meaning.
  const first=f.away===s.userSchoolId?f.away:f.home,second=first===f.home?f.away:f.home;
  const m=createMatch(s,first,second,`${f.competition} ${f.round}`,f.id);
  if(visible){s.activeMatch=m;if(m.finished)archiveResult(s,m);return;}
  finishMatch(s,m,{rotatePlayers:true});archiveResult(s,m);
}
function processAIFixtures(s) {
  for(const f of s.fixtures.filter(f=>f.status==='scheduled'&&f.date<=s.date&&f.home!==s.userSchoolId&&f.away!==s.userSchoolId))runFixture(s,f);
}
function monthly(s) {
  s.scouting.tokens=CONFIG.scoutActionsPerMonth;
  const school=userSchool(s);
  for(const id of school.roster) {
    const p=s.players[id],previous=p.measurements.at(-1);
    measure(s,p);observe(s,p,'月例の部内観察',school.quality+1);
    if(previous&&p.height-previous.height>=.4)record(p,s.date,`身体測定：${p.height.toFixed(1)}cm・${p.weight.toFixed(1)}kg。前回から身長が伸びた。`,'growth');
  }
  event(s,`${s.managers[0]?.name||'チーム連絡'}：月例測定を記録しました。今月の定期視察は2回です。`,'measurement');
  const activeLeads=s.scouting.leads.length;
  if(activeLeads<6&&random(s)<.27&&s.cohort.length) {
    const id=pick(s,s.cohort),source=s.alumni.length?`${pick(s,s.alumni).name}（OB）`:'地域指導者';
    const lead={id:`lead${s.nextId++}`,playerId:id,source,date:s.date,expires:addDays(s.date,random(s)<.5?7:14),used:false};
    s.scouting.leads.push(lead);event(s,`${source}から中学生の情報。${lead.expires}まで視察できます。`,'lead');
  }
}
function graduate(s) {
  const school=userSchool(s),graduates=school.roster.filter(id=>s.players[id].grade===3);
  s.history.push({date:s.date,season:s.season,type:'season',text:`${s.season}年度：${graduates.length}名が卒業。`,
    graduates:[...graduates],wins:s.results.filter(r=>r.date>=`${s.season}-04-01`&&r.winner===school.id).length});
  for(const team of s.schools) {
    for(const id of team.roster.filter(id=>s.players[id].grade===3)) {
      const p=s.players[id];p.stage='alumni';p.graduationYear=yearOf(s.date);p.graduationSchoolId=team.id;
      p.destination=pick(s,['大学で競技継続','地域クラブで競技継続','進学して新たな道へ','就職し地域のバスケへ']);
      record(p,s.date,`${team.name}を卒業。${p.destination}。通算${p.career.points}得点。`,'graduation');
      if(team.id===school.id) {
        measure(s,p);observe(s,p,'卒業時の振り返り',4);
        s.alumni.push({id:p.id,name:p.name,entryYear:p.entryYear,graduationYear:p.graduationYear});
      }
    }
    team.roster=team.roster.filter(id=>s.players[id].stage==='highSchool');team.starters=autoLineup(s,team);
  }
  const outgoing=s.managers.filter(m=>m.grade===3);
  outgoing.forEach(m=>s.managerHistory.push({...m,graduationYear:yearOf(s.date)}));
  s.managers=s.managers.filter(m=>m.grade<3);
  event(s,`${graduates.map(id=>s.players[id].name).join('、')}が卒業。高校での日々をHistoryに保存しました。`,'graduation');
}
function turnover(s) {
  const team=userSchool(s),oldCohort=[...s.cohort];
  const committed=new Set(team.commitments);
  const unallocated=shuffled(s,oldCohort.filter(id=>!committed.has(id)));
  s.season=academicYear(s.date);
  team.network=s.season>CONFIG.startYear?2:1;
  team.quality=Math.min(3,2+(s.season-CONFIG.startYear)*.15);
  for(const school of s.schools) {
    school.roster.forEach(id=>{s.players[id].grade++;});
    const incoming=school.id===team.id?[...school.commitments]:[];
    // AI schools recruit from the same pre-existing cohort; remaining entrants are general admission.
    if(school.id!==team.id) {
      unallocated.sort((a,b)=>recruitValue(s.players[b])-recruitValue(s.players[a]));
      for(let i=0;i<school.recruitCap&&unallocated.length;i++)incoming.push(unallocated.splice(integer(s,0,Math.min(5,unallocated.length-1)),1)[0]);
      const rest=shuffled(s,unallocated);unallocated.splice(0,unallocated.length,...rest);
    }
    const needed=Math.max(school.plannedIncoming,CONFIG.rosterFloor-school.roster.length);
    while(incoming.length<needed) {
      let id=unallocated.pop();
      if(!id){const p=createPlayer(s,{entryYear:s.season});s.players[p.id]=p;id=p.id;}
      incoming.push(id);
    }
    incoming.forEach(id=>{
      const p=s.players[id];p.stage='highSchool';p.grade=1;p.schoolId=school.id;p.entryYear=s.season;
      p.entryRoute=school.id===team.id&&committed.has(id)?'スカウト勧誘':'一般入部';
      p.recruiting.status='入学';record(p,s.date,`${school.name}に${p.entryRoute}で入部。`,'enrollment');
      school.roster.push(id);
      if(school.id===team.id){measure(s,p);observe(s,p,'入部時の観察',3);}
    });
    school.starters=autoLineup(s,school);school.commitments=[];
    school.reputation=school.reputation*.97+35*.03;
  }
  for(const id of unallocated) {
    const p=s.players[id];
    if(p.recruiting.discovered){p.stage='outside';p.destination='地域外の学校へ進学';record(p,s.date,p.destination,'enrollment');}
    else delete s.players[id];
  }
  // Unseen AI alumni become compact world history; known rivals and all own alumni remain.
  for(const [id,p] of Object.entries(s.players))if(p.stage==='alumni'&&p.graduationSchoolId!==team.id&&!p.recruiting.discovered)delete s.players[id];
  s.managers.forEach(m=>m.grade++);
  if(!s.managers.length)s.managers.push({id:`manager${s.nextId++}`,name:pick(s,['小野 春','相沢 葵','久保 ひなた','佐久間 凛']),grade:1,entryYear:s.season});
  beginRecruitingCycle(s);scheduleSeason(s);s.lastScrimmage=null;
  event(s,`${s.season}年度が始まりました。新入部員${team.roster.filter(id=>s.players[id].grade===1).length}名。新しいチームで再出発です。`,'enrollment');
}
function recruitValue(p) {return p.hidden.abilities.handling+p.hidden.abilities.finishing+p.hidden.potential*.4;}
function daily(s) {
  for(const school of s.schools) {
    for(const id of school.roster)developDay(s,s.players[id],school);
    if(school.training.menu!=='rest')for(const tactic of Object.values(school.tactics))school.familiarity[tactic]=clamp(school.familiarity[tactic]+(school.training.menu==='tactics'?.003:.00035),0,1);
  }
  const md=s.date.slice(5);
  if(md==='03-25')graduate(s);
  if(md==='04-01')turnover(s);
  if(s.date.endsWith('-01')&&md!=='04-01')monthly(s);
  processAIFixtures(s);
}
export function advanceDays(s,count,{autoMatches=false,stopMilestones=true}={}) {
  if(s.activeMatch&&!s.activeMatch.finished)throw Error('試合を終了してから日付を進めてください。');
  if(!Number.isInteger(count)||count<1||count>366)throw Error('進行日数は1〜366日です。');
  s.activeMatch=null;
  let advanced=0;
  while(advanced<count) {
    const due=pendingFixture(s);
    if(due) {
      if(!autoMatches){s.message=`${due.competition} ${due.round}の試合日です。Matchから開始してください。`;return {advanced,reason:'match'};}
      runFixture(s,due);
    }
    s.date=addDays(s.date,1);advanced++;daily(s);
    if(stopMilestones&&['03-25','04-01'].includes(s.date.slice(5))) {
      s.message=s.date.slice(5)==='03-25'?'卒業の日です。Historyから選手たちの記録を振り返れます。':'新年度です。新入生とスタメンを確認しましょう。';
      return {advanced,reason:'milestone'};
    }
  }
  if(autoMatches&&pendingFixture(s))runFixture(s,pendingFixture(s));
  const next=pendingFixture(s);
  s.message=next?`${next.competition}の試合日です。Matchへ進んでください。`:`${advanced}日進みました。練習・回復・成長が反映されています。`;
  return {advanced,reason:next?'match':'complete'};
}
export function scout(s,destination='local',playerId=null,leadId=null) {
  if(s.activeMatch&&!s.activeMatch.finished)throw Error('試合中は視察できません。');
  const school=userSchool(s);
  const lead=leadId?s.scouting.leads.find(l=>l.id===leadId):null;
  if(leadId&&(!lead||lead.used||lead.expires<s.date))throw Error('この紹介は期限切れか、すでに視察済みです。');
  if(!lead&&s.scouting.tokens<1)throw Error('今月の定期視察枠を使い切りました。翌月に2回補充されます。');
  if(!DESTINATIONS[destination])throw Error('視察先が不正です。');
  if(destination==='prefecture'&&school.network<2)throw Error('県大会視察は情報網の拡大後に利用できます。');
  if(playerId&&(!s.cohort.includes(playerId)||!s.players[playerId].recruiting.discovered))throw Error('再観察できる候補ではありません。');
  let ids;
  const context=lead?`${lead.source}の紹介`:playerId?'重点再観察':DESTINATIONS[destination].name;
  if(lead)ids=[lead.playerId];
  else if(playerId)ids=[playerId];
  else {
    let pool=s.cohort;
    if(destination==='local')pool=pool.slice(0,36);
    if(destination==='district')pool=pool.slice(0,72);
    if(destination==='prefecture')pool=[...pool].sort((a,b)=>recruitValue(s.players[b])-recruitValue(s.players[a])).slice(0,45);
    ids=shuffled(s,pool).slice(0,DESTINATIONS[destination].count);
  }
  let newly=0;
  for(const id of ids) {
    const p=s.players[id];
    if(!p.recruiting.discovered){newly++;p.recruiting.source=context;record(p,s.date,`${context}で初めて出会う。`,'scouting');}
    p.recruiting.discovered=true;p.recruiting.observations++;p.recruiting.lastObserved=s.date;
    p.recruiting.needsReobservation=false;observe(s,p,context,school.quality);
  }
  if(lead)lead.used=true;else{s.scouting.tokens--;s.scouting.used++;}
  s.scouting.lastResult={date:s.date,context,region:'緑川県',games:playerId||lead?1:2,ids,newly,reobserved:ids.length-newly,updated:ids.length};
  s.message=`${context}：${ids.length}名を観察。新規${newly}名、再観察${ids.length-newly}名。`;
  return ids;
}
export function recruit(s,id) {
  const school=userSchool(s),p=s.players[id];
  if(!s.cohort.includes(id)||!p?.recruiting.discovered)throw Error('発見済みの中学3年生を選んでください。');
  const r=p.recruiting;
  if(['内諾','辞退'].includes(r.status))throw Error('この候補の進路回答は確定しています。');
  if(school.commitments.length>=school.recruitCap)throw Error('今年度の勧誘獲得枠は満員です。');
  if(r.lastContact&&daysBetween(r.lastContact,s.date)<7)throw Error('次の勧誘まで7日空けてください。');
  r.contacts++;r.lastContact=s.date;r.interest=clamp(r.interest+14+integer(s,0,10)+school.reputation*.10,0,100);
  const competitive=p.hidden.abilities.three+p.hidden.abilities.finishing>95;
  if(r.contacts>=2 && random(s)<(r.interest/100)*(competitive?.63:.95)) {
    r.status='内諾';school.commitments.push(id);record(p,s.date,`${school.name}への入学を内諾。`,'recruiting');event(s,`${p.name}が入学を内諾しました。翌4月に入部します。`,'recruiting',id);
  } else if(r.contacts>=3) {r.status='辞退';record(p,s.date,`${school.name}への勧誘を辞退。他校を検討。`,'recruiting');}
  else {r.status='検討中';record(p,s.date,'監督から勧誘を受けた。進路を検討している。','recruiting');}
  s.message=`${p.name}：${r.status}。${r.status==='検討中'?'1週間後にもう一度話してみましょう。':''}`;
}
export function startScheduledMatch(s) {
  if(s.activeMatch&&!s.activeMatch.finished)throw Error('すでに試合中です。');
  const f=pendingFixture(s);if(!f)throw Error('本日の公式戦はありません。');runFixture(s,f,true);
}
export function startScrimmage(s,opponentId='s1') {
  if(s.activeMatch&&!s.activeMatch.finished)throw Error('すでに試合中です。');
  if(pendingFixture(s))throw Error('本日の公式戦を先に行ってください。');
  if(s.lastScrimmage&&daysBetween(s.lastScrimmage,s.date)<7)throw Error('練習試合は7日ごとに組めます。日付を進めてください。');
  if(!s.schools.some(t=>t.id===opponentId)||opponentId===s.userSchoolId)throw Error('対戦校が不正です。');
  s.activeMatch=createMatch(s,s.userSchoolId,opponentId);s.lastScrimmage=s.date;
  if(s.activeMatch.finished)archiveResult(s,s.activeMatch);
}
export function completeActive(s) {
  if(s.activeMatch?.finished&&!s.results.some(r=>r.id===s.activeMatch.id))archiveResult(s,s.activeMatch);
}
// The only write API used by the UI; every command validates identity and legal state.
export function command(s,type,args={}) {
  const school=userSchool(s);
  if(s.activeMatch&&!s.activeMatch.finished&&!['matchStep','matchResume','matchFinish','timeout','substitute','matchTactics','closeMatch'].includes(type))throw Error('試合中はMatch画面で指示してください。');
  switch(type) {
    case 'advance':return advanceDays(s,args.days,args);
    case 'scout':return scout(s,args.destination,args.playerId,args.leadId);
    case 'recruit':return recruit(s,args.id);
    case 'flag': {
      const p=s.players[args.id];if(!p||!s.cohort.includes(p.id)||!p.recruiting.discovered||!['shortlisted','needsReobservation'].includes(args.flag))throw Error('候補指定が不正です。');
      p.recruiting[args.flag]=!p.recruiting[args.flag];break;
    }
    case 'training':
      if(!TRAINING[args.menu]||!['light','normal','hard'].includes(args.intensity))throw Error('練習設定が不正です。');
      school.training={menu:args.menu,intensity:args.intensity};s.message=`練習方針を「${TRAINING[args.menu].name}」に変更しました。翌日から成長に反映されます。`;break;
    case 'playerTraining': {
      const p=s.players[args.id];if(!school.roster.includes(args.id)||(!TRAINING[args.menu]&&args.menu!=='team'))throw Error('個別練習設定が不正です。');
      p.training=args.menu;record(p,s.date,`個別練習を${args.menu==='team'?'チーム方針':TRAINING[args.menu].name}へ変更。`,'training');break;
    }
    case 'position': {
      const p=s.players[args.id];if(!school.roster.includes(args.id)||!POSITIONS.includes(args.position))throw Error('ポジション指定が不正です。');
      record(p,s.date,`${p.position}から${args.position}へ役割変更。`,'position');p.position=args.position;break;
    }
    case 'restricted': {
      const p=s.players[args.id];if(!school.roster.includes(args.id)||p.injury?.phase!=='restricted')throw Error('制限付き復帰段階の選手を選んでください。');
      p.allowRestricted=!p.allowRestricted;record(p,s.date,p.allowRestricted?'監督が制限付き出場を許可。':'監督が復帰まで休養を選択。','injury');break;
    }
    case 'starters': {
      if(!Array.isArray(args.ids)||args.ids.length!==5||new Set(args.ids).size!==5||args.ids.some(id=>!school.roster.includes(id)||!available(s.players[id])))throw Error('出場可能な異なる5名を選んでください。');
      school.starters=[...args.ids];s.message='スタメン5名を保存しました。';break;
    }
    case 'autoLineup':school.starters=autoLineup(s,school);s.message='コーチに編成を一任しました。';break;
    case 'tactics':
      if(!OFFENSE[args.offense]||!DEFENSE[args.defense])throw Error('戦術設定が不正です。');
      school.tactics={offense:args.offense,defense:args.defense};s.message='チーム戦術を保存しました。戦術練習で習熟できます。';break;
    case 'scheduledMatch':startScheduledMatch(s);break;
    case 'scrimmage':startScrimmage(s,args.opponentId);break;
    case 'matchResume':if(s.activeMatch)resumeMatch(s.activeMatch);break;
    case 'matchStep':if(s.activeMatch){stepMatch(s,s.activeMatch);completeActive(s);}break;
    case 'matchFinish':if(s.activeMatch){finishMatch(s,s.activeMatch,{rotatePlayers:!!args.rotatePlayers});completeActive(s);}break;
    case 'timeout':if(s.activeMatch)timeout(s.activeMatch);break;
    case 'substitute':if(s.activeMatch) {
      if(!s.activeMatch.lineups[0].includes(args.outId))throw Error('自校の選手を選んでください。');
      substitute(s,s.activeMatch,args.outId,args.inId);
    }break;
    case 'matchTactics':if(s.activeMatch)setMatchTactics(s.activeMatch,0,args.offense,args.defense);break;
    case 'closeMatch':
      if(s.activeMatch&&!s.activeMatch.finished)throw Error('試合を終了してから閉じてください。');
      s.activeMatch=null;break;
    default:throw Error('未対応の操作です。');
  }
}
