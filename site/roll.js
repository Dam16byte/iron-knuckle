// Two phones, one fight. Each runs the whole fight itself and only the presses travel. A press of yours counts at once;
// the other side's is guessed until it arrives, and if the guess was wrong the fight goes back to that step and is run again.
const FK=['x','y','z','vy','yaw','vx','vz','ph','hp','red','gd','sm','sw','st','clip','cf','cs','loop','bl','blend','t','mv','mvx','done','combo','cdm','cd','jug','inv','lock','lw','B','bt','np','pv','wins','meter','ser','lun','lt','hitOk','fired','da','pdg','stun','lf','ls','fin','wy','fl'],GK=['t','time','stop','slow','phase','pt','round'];
const ar=a=>a?a.slice():a,ob=o=>o?{...o}:o;
// everything the rules know, by value; fighters are named by their place
export function save(F){const g={f:[],w:[]};for(const k of GK)g[k]=F[k];g.win=F.win?F.f.indexOf(F.win):-1;for(const f of F.f){const o={};for(const k of FK)if(f[k]!==undefined)o[k]=f[k];o.gr=ob(f.gr);if(o.gr)o.gr.g=ar(o.gr.g);o.sup=ob(f.sup);o.buf=f.buf.map(ar);o.held=ob(f.held);o.pd=ar(f.pd);o.last=ar(f.last);o.cdf=f.cdf?F.f.indexOf(f.cdf):-1;g.f.push(o)}for(const w of F.w)g.w.push({r:w,o:F.f.indexOf(w.o),x:w.x,z:w.z,yaw:w.yaw,t:w.t,id:w.id,dead:w.dead});return g}
export function load(F,g){for(const k of GK)F[k]=g[k];F.win=g.win<0?null:F.f[g.win];g.f.forEach((o,i)=>{const f=F.f[i];for(const k of FK)f[k]=o[k];f.gr=ob(o.gr);f.sup=ob(o.sup);f.buf=o.buf.map(ar);f.held=ob(o.held);f.pd=ar(o.pd);f.last=ar(o.last);f.cdf=o.cdf<0?undefined:F.f[o.cdf]});F.w=g.w.map(q=>Object.assign(q.r||{},{o:F.f[q.o],x:q.x,z:q.z,yaw:q.yaw,t:q.t,id:q.id,dead:q.dead}))}
const flat=g=>({...g,w:g.w.map(w=>({...w,r:undefined}))});
export const pack=g=>JSON.stringify(flat(g));
// far enough apart to matter: two makes of browser may round the last digit differently, and that is nothing
export function apart(a,b){for(const k of['phase','round','win'])if(a[k]!==b[k])return k;if(Math.abs(a.pt-b.pt)>0)return'pt';if(a.w.length!==b.w.length)return'w';for(let i=0;i<2;i++){const p=a.f[i],q=b.f[i];for(const k of['st','clip','mv','hp','combo','wins'])if((p[k]??null)!==(q[k]??null))return k+i;for(const[k,e]of[['x',.02],['z',.02],['y',.02],['cf',.05],['meter',.05],['gd',.1]])if(Math.abs(p[k]-q[k])>e)return k+i}return''}
const LATE=new Set(['ko','time','cele','over','next']);// too big to show on a guess
export const enc=i=>({x:Math.max(-100,Math.min(100,Math.round((i.mx||0)*100))),z:Math.max(-100,Math.min(100,Math.round((i.mz||0)*100))),b:(i.P?1:0)|(i.K?2:0)|(i.S?4:0)|(i.U?8:0)|(i.B?16:0)|(i.E?32:0)});
const dec=e=>({mx:e.x/100,mz:e.z/100,P:e.b&1,K:e.b>>1&1,S:e.b>>2&1,U:e.b>>3&1,B:e.b>>4&1,E:e.b>>5&1}),same=(a,b)=>a.x===b.x&&a.z===b.z&&a.b===b.b,ZE={x:0,z:0,b:0};
export class Roll{
 // me: 0 for the one who made the room, 1 for the guest. out(buffer) sends, show(name,...) is the game's own event hook, before() runs just ahead of the newest step
 constructor(F,me,{out,show,before,delay=2,max=9,id=0}){Object.assign(this,{F,me,out,show,before,D:delay,max,id});this.n=0;this.mine=new Map;this.his=new Map;this.used=new Map;this.st=new Map;this.seen=new Map;this.late=[];for(let i=0;i<delay;i++){this.mine.set(i,ZE);this.his.set(i,ZE)}this.rc=delay;this.ack=delay;this.dirty=1e9;this.at=new Map;this.rtt=90;this.adv=0;this.radv=0;this.skip=0;this.wait=0;this.back=0;this.fix=0;this.auth=null;F.ev=(e,...a)=>this.event(e,a)}
 event(e,a){const k=e+'|'+a.map(x=>x&&x.C?this.F.f.indexOf(x):typeof x==='string'?x:'').join(),s=this.seen.get(this.k)||this.seen.set(this.k,new Set).get(this.k);if(LATE.has(e)){this.late=this.late.filter(q=>!(q.n===this.k&&q.k===k));this.late.push({n:this.k,k,e,a});return}if(s.has(k))return;s.add(k);this.show(e,...a)}
 // one step of the fight; slow motion belongs to the fight too
 one(k,newest){const F=this.F;this.k=k;this.st.set(k,save(F));const h=this.his.get(k)||this.his.get(this.rc-1)||ZE;this.used.set(k,h);const m=this.mine.get(k)||ZE,I=this.me?[dec(h),dec(m)]:[dec(m),dec(h)];if(F.slow>0&&F.slow--%3){if(newest)this.before(1);return}if(newest)this.before(0);F.step(I)}
 tick(inp){const F=this.F;if(this.auth)this.settle();
  if(this.n-this.rc>=this.max){this.wait++;this.send();return false}
  if((this.adv-this.radv)/2>.9&&this.skip<=0&&this.n>30){this.skip=9;this.send();return false}this.skip--;this.wait=0;
  this.mine.set(this.n+this.D,enc(inp));this.redo();this.one(this.n,true);this.n++;
  const c=Math.min(this.rc,this.n);if(this.late.length){const L=this.late.filter(q=>q.n<c);this.late=this.late.filter(q=>q.n>=c);L.sort((a,b)=>a.n-b.n).forEach(q=>this.show(q.e,...q.a))}
  for(const M of[this.st,this.used,this.seen])M.delete(this.n-150);this.mine.delete(this.n-300);this.his.delete(this.n-300);this.send();return true}
 redo(){if(this.dirty>=this.n){this.dirty=1e9;return}const a=this.dirty;this.dirty=1e9;if(!this.st.has(a))return;load(this.F,this.st.get(a));this.late=this.late.filter(q=>q.n<a);this.back=Math.max(this.back,this.n-a);for(let k=a;k<this.n;k++)this.one(k,false)}
 // the newest step that no late press can change any more
 sure(){return Math.min(this.rc,this.n)}
 snap(k){this.redo();return this.st.get(k)}
 // the room maker's word is final: if this side has drifted, take his state and run on from there
 truth(k,g){this.auth={k,g}}
 settle(){const{k,g}=this.auth;if(k>=this.sure())return;this.auth=null;this.redo();const s=this.st.get(k);if(!s)return;this.off=apart(s,g);if(this.off){this.fix++;g.w.forEach((w,i)=>{w.r=s.w[i]?.r});load(this.F,g);for(let q=k;q<this.n;q++)this.one(q,false)}}
 send(){const a=this.ack,z=this.n-1+this.D,c=Math.max(0,Math.min(40,z-a+1)),v=new DataView(new ArrayBuffer(16+c*3));v.setUint8(0,this.id&255);v.setUint32(1,this.n);v.setUint32(5,this.rc);v.setInt8(9,Math.max(-120,Math.min(120,Math.round(this.adv*4))));v.setUint32(10,a);v.setUint8(14,c);for(let i=0;i<c;i++){const m=this.mine.get(a+i)||ZE;v.setInt8(16+i*3,m.x);v.setInt8(17+i*3,m.z);v.setUint8(18+i*3,m.b)}if(!this.at.has(this.n)){this.at.set(z,performance.now());this.at.delete(z-200)}this.out(v.buffer)}
 got(buf){const v=new DataView(buf);if(v.byteLength<16||v.getUint8(0)!==(this.id&255))return;const rn=v.getUint32(1),ak=v.getUint32(5),a=v.getUint32(10),c=v.getUint8(14);this.heard=performance.now();
  if(ak>this.ack){this.ack=ak;const t=this.at.get(ak-1);if(t)this.rtt+=(performance.now()-t-this.rtt)*.1}
  if(rn>=(this.rn||0)){this.rn=rn;this.radv=v.getInt8(9)/4;this.adv+=((this.n-(rn+this.rtt/33.3))-this.adv)*.12}
  for(let i=0;i<c;i++){const f=a+i;if(f!==this.rc)continue;const e={x:v.getInt8(16+i*3),z:v.getInt8(17+i*3),b:v.getUint8(18+i*3)};this.his.set(f,e);this.rc++;const u=this.used.get(f);if(f<this.n&&u&&!same(u,e))this.dirty=Math.min(this.dirty,f)}}
}
