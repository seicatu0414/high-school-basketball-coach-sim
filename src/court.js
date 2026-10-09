import { CONFIG } from './config.js';
const reactionNames={screenHit:'接触',wrongStep:'逆を突かれた',lateHelp:'ヘルプ遅れ',helpCommit:'ヘルプ',overCommit:'寄りすぎ',lateRecover:'戻り遅れ',rebound:'リバウンド',spacing:'位置調整'};
export class CourtRenderer {
  constructor(){this.canvas=null;this.match=null;this.previous={};this.targets={};this.changed=0;this.frame=0;this.grid=false;}
  attach(canvas,match,grid=false,duration=1200) {
    this.canvas=canvas;this.grid=grid;
    const now=performance.now();
    const progress=Math.min(1,(now-this.changed)/(this.duration||1200));this.duration=duration;
    if(this.match?.elapsed!==match.elapsed||this.match?.id!==match.id||JSON.stringify(this.match.lineups)!==JSON.stringify(match.lineups)) {
      const previous={};
      for(const p of match.players.filter(p=>p.spatial)) {
        const old=this.previous[p.id]||this.targets[p.id];const target=this.targets[p.id]||old;
        const z=p.spatial.zone;
        previous[p.id]=old?{x:old.x+(target.x-old.x)*progress,y:old.y+(target.y-old.y)*progress}:{x:(z%15+.5)*28/15,y:(Math.floor(z/15)+.5)*15/12};
      }
      this.previous=previous;this.targets=Object.fromEntries(match.players.filter(p=>p.spatial).map(p=>[p.id,{x:(p.spatial.zone%15+.5)*28/15,y:(Math.floor(p.spatial.zone/15)+.5)*15/12}]));
      this.changed=now;
    }
    this.match=match;
    if(!this.frame)this.frame=requestAnimationFrame(()=>this.draw());
  }
  detach(){this.canvas=null;if(this.frame)cancelAnimationFrame(this.frame);this.frame=0;}
  draw() {
    this.frame=0;if(!this.canvas?.isConnected||!this.match)return;
    const cv=this.canvas,ctx=cv.getContext('2d'),width=cv.clientWidth||850,height=width*17/30,dpr=window.devicePixelRatio||1;
    if(cv.width!==Math.round(width*dpr)||cv.height!==Math.round(height*dpr)){cv.width=Math.round(width*dpr);cv.height=Math.round(height*dpr);}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
    const scale=width/30;ctx.translate(scale,scale);ctx.scale(scale,scale);
    ctx.fillStyle='#cc9a62';ctx.fillRect(-1,-1,30,17);
    for(let x=0;x<28;x+=1.4){ctx.fillStyle=Math.round(x/1.4)%2?'#d9b17d':'#ddb987';ctx.fillRect(x,0,1.4,15);}
    ctx.fillStyle='#347271';ctx.fillRect(0,5.05,5.8,4.9);ctx.fillRect(22.2,5.05,5.8,4.9);
    ctx.strokeStyle='#fff7dc';ctx.lineWidth=.06;
    const line=(x,y,a,b)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
    const circle=(x,y,r,start=0,end=Math.PI*2)=>{ctx.beginPath();ctx.arc(x,y,r,start,end);ctx.stroke();};
    ctx.strokeRect(0,0,28,15);line(14,0,14,15);circle(14,7.5,1.8);
    [false,true].forEach(right=>{
      ctx.save();if(right){ctx.translate(28,0);ctx.scale(-1,1);}
      ctx.strokeRect(0,5.05,5.8,4.9);circle(5.8,7.5,1.8);circle(1.575,7.5,1.25,-Math.PI/2,Math.PI/2);
      const angle=Math.asin(6.6/6.75),x=1.575+Math.sqrt(6.75**2-6.6**2);
      line(0,.9,x,.9);line(0,14.1,x,14.1);circle(1.575,7.5,6.75,-angle,angle);
      ctx.strokeStyle='#eff9f4';ctx.lineWidth=.13;line(1.2,6.6,1.2,8.4);
      ctx.strokeStyle='#e4772b';circle(1.575,7.5,.225);ctx.restore();
    });
    if(this.grid) {
      ctx.strokeStyle='#173e4530';ctx.lineWidth=.025;
      for(let x=1;x<CONFIG.court.columns;x++)line(x*28/15,0,x*28/15,15);
      for(let y=1;y<CONFIG.court.rows;y++)line(0,y*15/12,28,y*15/12);
    }
    ctx.fillStyle='#ffffff45';ctx.font='bold 1px sans-serif';ctx.textAlign='center';ctx.fillText('AOBA',14,7.85);
    const progress=Math.min(1,(performance.now()-this.changed)/this.duration),ease=1-(1-progress)**2,positions={};
    for(const p of this.match.players.filter(p=>p.spatial)) {
      const a=this.previous[p.id]||this.targets[p.id],b=this.targets[p.id]||a;
      if(!a)continue;
      let x=a.x+(b.x-a.x)*ease,y=a.y+(b.y-a.y)*ease;
      const reaction=this.match.reactions.find(r=>r.playerId===p.id);
      if(reaction?.type==='wrongStep')x+=Math.sin(progress*Math.PI*2)*.35;
      if(reaction?.type==='screenHit')x+=Math.sin(progress*Math.PI*3)*.16;
      positions[p.id]={x,y};
      ctx.save();ctx.translate(x,y);
      if(p.id===this.match.ball&&!['outlet','rebound'].includes(this.match.phase)){ctx.strokeStyle='#fff';ctx.lineWidth=.13;ctx.beginPath();ctx.arc(0,0,.59,0,Math.PI*2);ctx.stroke();}
      const home=p.schoolId===this.match.schools[0].id;
      if(reaction?.type==='screenHit')ctx.scale(1+Math.sin(progress*Math.PI)*.15,1-Math.sin(progress*Math.PI)*.18);
      ctx.shadowColor='#0005';ctx.shadowBlur=2;ctx.fillStyle=home?'#f0b650':'#244f70';ctx.strokeStyle=home?'#714a1d':'#d7e9ec';ctx.lineWidth=.065;
      ctx.beginPath();ctx.arc(0,0,.41,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
      ctx.fillStyle=home?'#263a36':'#fff';ctx.font='bold .35px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(p.number),0,0);
      ctx.font='bold .29px sans-serif';ctx.strokeStyle='#f7ead5';ctx.lineWidth=.07;ctx.strokeText(p.name.split(' ')[0],0,.68);ctx.fillStyle='#173a42';ctx.fillText(p.name.split(' ')[0],0,.68);
      ctx.fillStyle='#263a36';ctx.fillRect(-.48,.91,.96,.13);ctx.fillStyle=p.fatigue>=60?'#c5392f':'#207c5c';ctx.fillRect(-.48,.91,.96*(1-p.fatigue/100),.13);
      if(reaction&&reaction.type!=='spacing') {
        ctx.font='bold .25px sans-serif';const label=reactionNames[reaction.type]||reaction.type;
        ctx.fillStyle='#143d43';ctx.fillRect(-1,-1.05,2,.38);ctx.fillStyle='#fff';ctx.fillText(label,0,-.85);
      }
      ctx.restore();
    }
    const ball=this.match.phase==='outlet'?null:this.match.phase==='rebound'?{x:this.match.attacksRight[this.match.possession]?26:1,y:7.5}:positions[this.match.ball];
    if(ball){ctx.fillStyle='#e86d2b';ctx.strokeStyle='#7e371a';ctx.lineWidth=.045;ctx.beginPath();ctx.arc(ball.x+.49,ball.y+.20,.17,0,Math.PI*2);ctx.fill();ctx.stroke();}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#143c41';ctx.font='11px sans-serif';ctx.textAlign='left';ctx.fillText('28 × 15 m  ·  15 × 12 zones',12,height-8);
    this.frame=requestAnimationFrame(()=>this.draw());
  }
}
