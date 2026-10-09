// Presentation reads only public match data and never advances the simulation.
export const WATCH_SPEEDS = { '2400':'ゆっくり', '1500':'標準', '450':'高速', '120':'超高速' };
export const DEFAULT_WATCH_SPEED = 1500;
const phases={outlet:'攻守交代・ボール運び',setup:'攻撃の配置を作る',approach:'スクリーンへ移動',screen:'スクリーン',roll:'ロール／ポップ',decision:'パス・突破の判断',shot:'シュート態勢',rebound:'リバウンド争い'};
export function matchSituation(m) {
  const own=m.userSide<0?0:m.userSide;
  const latest=m.log.at(-1);
  const result=[...m.log].reverse().find(e=>['basket','miss','freeThrow','turnover','rebound'].includes(e.type)&&m.elapsed-e.elapsed<=3);
  const actor=m.players.find(p=>p.id===result?.actorId);
  const side=result?.side??(actor?m.schools.findIndex(t=>t.id===actor.schoolId):m.possession);
  const shot=result?.shotPoints?`${result.shotPoints}P`: 'シュート';
  const headline=result?.type==='freeThrow'?`ファウル → フリースロー ${result.freeThrows?.length??''}本`
    :result?.type==='basket'?`${shot} 成功！ +${result.points??''}点`
    :result?.type==='miss'?`${shot} 失敗 → リバウンド`
    :result?.type==='turnover'?'ボール奪取！ 相手のターンオーバー':result?.type==='rebound'?'リバウンド確保':null;
  return {own,ownRight:m.attacksRight[own],status:m.finished?'試合終了':m.break?m.breakReason:phases[m.phase]||'攻撃を組み立て中',
    headline:headline||latest?.text||'試合開始を待っています',detail:result?.text||'',result,
    resultTeam:result?`${side===own?'自校':'相手'} · ${m.schools[side]?.name||''}`:'',
    possession:m.finished?'試合終了':m.break?'中断中':`${m.possession===own?'自校の攻撃':'相手の攻撃'} · ${m.schools[m.possession].name}`,
    holder:m.phase==='rebound'?'ルーズボール':m.phase==='outlet'?'次の攻撃へ':m.players.find(p=>p.id===m.ball)?.name||'ボール移動中'};
}
export function watchDelay(m,speed) {
  const key=m.log.some(e=>e.elapsed===m.elapsed&&['basket','miss','freeThrow','turnover'].includes(e.type));
  return key&&speed>=1500?Math.max(speed,m.log.some(e=>e.elapsed===m.elapsed&&e.type==='freeThrow')?5500:3200):speed;
}
