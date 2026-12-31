// Finding each other and staying in touch. A small public service introduces the two phones; after that they talk straight to each other.
const PRE='iron-knuckle-room-',HOME='https://dam16byte.github.io/iron-knuckle/';
const lib=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=ok;s.onerror=()=>no({type:'network'});document.head.append(s)});
export const link=c=>{const h=/github\.io$/.test(location.hostname)?location.origin+location.pathname:HOME;return h+'#bilik='+c};
const WHY={'peer-unavailable':'Bilik tu tak dijumpai. Semak nombor, atau minta kawan buat bilik baru.',full:'Bilik tu dah penuh.',old:'Versi game kau dan kawan tak sama. Tutup dan buka semula game pada kedua-dua phone.',late:'Phone kau berdua tak dapat bersambung terus. Cuba tukar dari data ke WiFi, atau sebaliknya.','browser-incompatible':'Pelayar ni tak sokong online. Cuba buka dalam Chrome atau Safari.'};
export const why=t=>WHY[t]||(/github\.io$/.test(location.hostname)||window.__peer?'Tak dapat sambung ke pelayan online. Semak internet, kemudian cuba lagi.':'Online tak boleh dari sini. Buka dam16byte.github.io/iron-knuckle dalam pelayar.');
export class Net{
 // on: room(code), up(host), say(message), press(buffer), gone(reason), fail(reason)
 constructor(ver,on){this.ver=ver;this.on=on;this.gen=0}
 opts(){return{debug:0,...(window.__peer||{}),...(window.__peer?{}:{config:{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}]}})}}
 async open(id,g){await lib();if(g!==this.gen)throw 0;return new Promise((ok,no)=>{const p=new Peer(id,this.opts());this.p=p;p.once('open',()=>ok(p));p.on('error',e=>{if(g!==this.gen)return;no(e);if(p.open||e.type==='peer-unavailable')this.oops(e.type)});p.on('disconnected',()=>{if(g===this.gen&&!p.destroyed&&!this.live)setTimeout(()=>{try{p.reconnect()}catch{}},800)})})}
 oops(t){if(this.live&&t!=='peer-unavailable')return;const g=this.gen;setTimeout(()=>{if(g===this.gen){this.close();this.on.fail(t)}})}
 async make(){this.close();const g=this.gen;this.host=true;for(let k=0;k<6;k++){const c=String(10000+Math.floor(Math.random()*90000));try{const p=await this.open(PRE+c,g);p.on('connection',d=>this.meet(d,g));this.code=c;this.on.room(c);return}catch(e){if(g!==this.gen)return;this.p?.destroy();if(e?.type!=='unavailable-id'){this.close();this.on.fail(e?.type);return}}}this.on.fail('network')}
 async join(c){this.close();const g=this.gen;this.host=false;this.code=c;try{const p=await this.open(undefined,g);this.meet(p.connect(PRE+c,{label:'talk',reliable:true,serialization:'json'}),g);this.meet(p.connect(PRE+c,{label:'press',reliable:false,serialization:'raw'}),g);this.lt=setTimeout(()=>{if(g===this.gen&&!this.live)this.oops('late')},18000)}catch(e){if(g===this.gen)this.oops(e?.type)}}
 meet(d,g){if(g!==this.gen)return;const k=d.label==='press'?'b':'a';if(this.host&&this.who&&d.peer!==this.who){d.on('open',()=>{try{d.send({t:'full'})}catch{}setTimeout(()=>d.close(),400)});return}if(this.host)this.who=d.peer;this[k]=d;
  d.on('open',()=>{if(k==='a')this.say({t:'hi',v:this.ver});this.pair()});d.on('data',x=>{if(g!==this.gen)return;if(k==='b'){const f=y=>this.on.press(y);x instanceof ArrayBuffer?f(x):x?.arrayBuffer?x.arrayBuffer().then(f):x?.buffer&&f(x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength));return}this.hear(x)});
  const end=()=>{if(g!==this.gen||this[k]!==d)return;if(this.live){this.close();this.on.gone()}else if(this.host){this.who=this.a=this.b=null;this.ok=0}};d.on('close',end);d.on('error',end);d.on('iceStateChanged',s=>{if(s==='failed')end()})}
 hear(x){if(x.t==='full'){this.oops('full');return}if(x.t==='bye'){const l=this.live;this.close();if(l)this.on.gone();return}if(x.t==='hi'){if(x.v!==this.ver){this.close();this.on.fail('old');return}this.ok=1;this.pair();return}if(this.live)this.on.say(x);else(this.q||(this.q=[])).push(x)}
 pair(){if(!this.live&&this.ok&&this.a?.open&&this.b?.open){this.live=true;clearTimeout(this.lt);this.on.up(this.host);for(const x of this.q||[])this.on.say(x);this.q=null}}
 say(x){try{this.a?.open&&this.a.send(x)}catch{}}
 press(b){const c=this.b?.dataChannel;if(c?.readyState==='open'&&c.bufferedAmount<16384)try{c.send(b)}catch{}}
 close(){const p=this.p;this.gen++;if(this.a?.open)this.say({t:'bye'});this.live=false;this.p=this.a=this.b=this.who=this.q=null;this.ok=0;clearTimeout(this.lt);if(p)setTimeout(()=>p.destroy(),300)}
}
