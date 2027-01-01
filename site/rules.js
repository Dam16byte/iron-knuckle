// Fighters, moves and the fight simulation. 60 ticks a second; no drawing in here.
// The ring is a plane (x,z). yaw 0 looks along +z. A fighter's position is his hips. Clip frames count 30ths of a second.
// move: clip c, from a to b at s frames a tick; h = hits [from,to,limb,damage,kind,extra reach]; cn = first frame that may flow on; n = what the next P or K becomes
export const CHARS={
shwe:{name:'Shwe Tha',tag:'The Golden One',style:'Lethwei',file:'shwe.glb',idle:'LethweiStance',intro:['LekkhaMoun',0,76,.62],win:['Cele',47,130,.5,82],col:'#f2ab34',scale:1.08,walk:.122,run:.33,pow:1,
 m:{P1:{c:'Jab',a:4,b:23,s:.92,h:[[10,14,'A_handL',38,'l',.4]],cn:14,n:{P:'P2',K:'PK'}},P2:{c:'Elbows',a:14,b:31,s:1.1,h:[[22,26,'A_forearmR',46,'m',.5]],cn:27,n:{P:'P3',K:'PPK'}},P3:{c:'Elbows',a:27,b:50,s:1.1,h:[[31,36,'A_forearmL',56,'m',.5]],cn:37,n:{P:'P4',K:'K2'}},P4:{c:'Grab',a:2,b:56,s:.95,h:[[6,12,'A_handL',0,'G',1.1]],g:[44,72]},
 PK:{c:'StraightKick',a:10,b:38,s:1.15,h:[[17,22,'toeR',62,'m']],cn:24,n:{P:'P3',K:'K2'}},PPK:{c:'JumpElbow',a:10,b:46,s:1.1,h:[[18,27,'A_forearmL',66,'u',1]],cn:30,n:{P:'P2',K:'K2'}},
 K1:{c:'StraightKick',a:7,b:38,s:.90,h:[[17,22,'toeR',66,'m']],cn:24,n:{K:'K2',P:'P2'}},K2:{c:'Roundhouse',a:8,b:42,s:1.05,h:[[16,21,'toeR',80,'h']],cn:24,n:{K:'K3',P:'P4'}},K3:{c:'KickSpinBackfist',a:11,b:60,s:1.25,h:[[19,24,'toeL',50,'m'],[33,39,'A_handR',78,'k',2]]},
 RP:{c:'JumpElbow',a:7,b:50,s:.95,h:[[17,28,'A_forearmL',98,'k',1]],go:.24},RK:{c:'StraightKick',a:8,b:42,s:.9,h:[[17,22,'toeR',94,'k']],go:.26},SW:{c:'Sweep',a:1,b:22,s:.68,h:[[7,12,'toeR',58,'g',.4]]},
 S:{c:'LekkhaMoun',a:10,b:32,s:.78,h:[],wave:18,sp:1},SF:{c:'Grab',a:0,b:56,s:.75,h:[[6,12,'A_handL',0,'G',1.2]],g:[54,84],go:.34,sp:1},SS:{c:'KickSpinBackfist',a:9,b:62,s:1.25,h:[[19,24,'toeL',56,'m'],[33,39,'A_handR',74,'k',1]],sp:1},SB:{c:'Meteor',a:2,b:51,s:1.08,h:[[21,29,'head',124,'k',1.5]],tr:5.0,sp:1},BP:{c:'SikuBalas',a:1,b:42,s:1.06,h:[[17,24,'A_forearmR',74,'h',1.3]],tr:2,iv:10},BK:{c:'Tolak',a:1,b:35,s:.95,h:[[11,18,'toeR',74,'k',.6]],tr:1.3}},
 names:{S:'Gelombang Lekkha Moun',SF:'Hantukan Besi',SS:'Libasan Pusing',SB:'Hantukan Meteor',BP:'Siku Balas',BK:'Tendang Tolak',SW:'Sapuan',U:'Sembilan Anggota'},
 str:[['P P P P','Jab, siku, siku, tangkap dan hantuk'],['P P K','Siku terbang: lambung lawan'],['P K K K','Jab, tendang, libas, pusing'],['K K K','Tendang, libas, pusing'],['K P P K','Tendang, siku, siku, libas']],
 sup:{n:9,dmg:330,seq:[['Jab',5,17,1.2,[[12,'A_handL']]],['Elbows',13,38,1.35,[[24,'A_forearmR'],[34,'A_forearmL']]],['StraightKick',9,26,1.3,[[20,'toeR']]],['Roundhouse',8,26,1.25,[[18,'toeR']]],['KickSpinBackfist',12,44,1.45,[[22,'toeL'],[36,'A_handR']]],['Jab',5,17,1.2,[[12,'A_handL']]],['Headbutt',6,48,.95,[[21,'head']]]]}},
maha:{name:'Mahakan',tag:'Deity of Death',style:'Muay Boran',file:'maha.glb',idle:'Guard',intro:['StanceFlow',0,58,.55],win:['Cele',64,142,.5,94],col:'#e2211c',scale:1,walk:.115,run:.31,pow:.93,
 m:{P1:{c:'Punches',a:6,b:23,s:.86,h:[[12,16,'A_handL',36,'l']],cn:17,n:{P:'P2',K:'PK'}},P2:{c:'Punches',a:22,b:38,s:1.1,h:[[27,31,'A_handR',40,'l']],cn:32,n:{P:'P3',K:'PPK'}},P3:{c:'Punches',a:35,b:50,s:1.1,h:[[40,44,'B_handL',42,'m',1.4]],cn:44,n:{P:'P4',K:'K2'}},P4:{c:'Punches',a:49,b:74,s:1.1,h:[[56,61,'B_handR',56,'h',1.6]],cn:61,n:{P:'P5',K:'K2'}},P5:{c:'Climb',a:2,b:82,s:1,h:[[6,12,'B_handL',0,'G',1.6]],g:[40,74]},
 PK:{c:'HighKick',a:13,b:40,s:1.1,h:[[19,24,'toeR',62,'m',.8]],cn:26,n:{P:'P3',K:'K2'}},PPK:{c:'HighKick',a:13,b:42,s:1.1,h:[[19,24,'toeR',66,'u',.9]],cn:27,n:{P:'P2',K:'K2'}},
 K1:{c:'HighKick',a:9,b:40,s:.90,h:[[19,24,'toeR',66,'m',.8]],cn:26,n:{K:'K2',P:'P2'}},K2:{c:'SpinHeelKick',a:12,b:52,s:1.15,h:[[23,29,'toeR',82,'h']],cn:32,n:{K:'K3',P:'P5'}},K3:{c:'FlyingKnee',a:16,b:60,s:1.35,h:[[34,44,'shinR',92,'k',1]],go:.10},
 RP:{c:'JumpElbow',a:14,b:56,s:1.15,h:[[36,42,'A_forearmR',98,'k',1]],go:.16},RK:{c:'FlyingKnee',a:14,b:60,s:1.4,h:[[33,44,'shinR',96,'k',1]],go:.18},SW:{c:'Sweep',a:1,b:22,s:.66,h:[[7,12,'toeR',60,'g',.4]]},
 S:{c:'WaiKhru',a:9,b:32,s:.78,h:[],wave:25,sp:1},SF:{c:'Punches',a:3,b:72,s:1.25,h:[[13,17,'A_handL',30,'t'],[28,32,'A_handR',30,'t'],[40,44,'B_handL',30,'t',1.4],[48,52,'A_handL',32,'t'],[56,61,'B_handR',52,'k',1.6]],go:.16,sp:1},SS:{c:'SpinHeelKick',a:9,b:52,s:1.2,h:[[22,30,'toeR',126,'k',.4]],sp:1},SB:{c:'Hentaman',a:2,b:58,s:1.1,h:[[26,31,'A_handL',130,'k',1.6]],tr:4.2,sp:1},BP:{c:'Naga',a:1,b:37,s:1,h:[[11,18,'B_handL',66,'u',1.2]],cn:25,n:{P:'P2',K:'K2'},tr:1.2},BK:{c:'Kapak',a:1,b:45,s:1.12,h:[[21,26,'toeR',84,'h',.8]],tr:1.9}},
 names:{S:'Gelombang Maut',SF:'Empat Penumbuk',SS:'Tumit Maut',SB:'Hentaman Dewa',BP:'Naga Bangkit',BK:'Tendangan Kapak',SW:'Sapuan',U:'Dua Belas Anggota'},
 str:[['P P P P P','Empat tumbukan, panjat, siku kepala'],['P P K','Sepak tinggi: lambung lawan'],['P K K K','Jab, sepak, tumit, lutut terbang'],['K K K','Sepak, tumit, lutut terbang'],['K P P K','Sepak, tumbuk, tumbuk, tumit']],
 sup:{n:12,dmg:330,seq:[['Punches',10,60,1.5,[[14,'A_handL'],[29,'A_handR'],[41,'B_handL'],[57,'B_handR']]],['OverheadElbows',15,64,1.6,[[21,'A_forearmR'],[41,'B_forearmL'],[60,'A_forearmL']]],['HighKick',13,30,1.3,[[21,'toeR']]],['SpinHeelKick',12,38,1.35,[[26,'toeR']]],['Punches',10,33,1.5,[[14,'A_handL'],[29,'A_handR']]],['FlyingKnee',14,62,1.05,[[41,'shinR']]]]}}};
CHARS.belang={name:'Belang',tag:'The Chained Tiger',style:'Silat Harimau',file:'belang.glb',idle:'SilatIdle',charge:['Auman',3],intro:['Buka',8,81,.58],win:['Cele',58,166,.5,124],col:'#ff9a2e',scale:1,walk:.126,run:.35,pow:.85,
	 m:{P1:{c:'Cakar',a:3,b:21,s:.92,h:[[9,13,'A_handR',38,'l',.5]],cn:14,n:{P:'P2',K:'PK'}},P2:{c:'Cakar',a:15,b:33,s:1.08,h:[[21,26,'A_handL',42,'m',.5]],cn:27,n:{P:'P3',K:'PPK'}},P3:{c:'Cakar',a:28,b:47,s:1.12,h:[[36,41,'A_handR',54,'m',.8]],cn:42,n:{P:'P4',K:'K2'}},P4:{c:'Cakar',a:42,b:67,s:1,h:[[48,54,'A_handL',62,'u',1]],cn:56,n:{P:'RP',K:'RP'}},
	 PK:{c:'Tendang',a:4,b:26,s:1.05,h:[[9,14,'toeR',60,'m',.5]],cn:15,n:{P:'P3',K:'K2'}},PPK:{c:'Sapuan',a:52,b:93,s:1.15,h:[[64,70,'toeL',66,'u',1]],cn:78,n:{P:'RP',K:'RP'}},
	 K1:{c:'Tendang',a:2,b:26,s:.92,h:[[9,14,'toeR',64,'m',.5]],cn:15,n:{K:'K2',P:'P2'}},K2:{c:'Sapuan',a:19,b:56,s:1.35,h:[[27,33,'toeL',74,'h',.6]],cn:47,n:{K:'K3',P:'K3'}},K3:{c:'Sapuan',a:49,b:93,s:1.3,h:[[64,70,'toeL',70,'u',1]],cn:78,n:{P:'RP',K:'RP'}},
	 RP:{c:'Terkam',a:7,b:50,s:1.25,h:[[23,31,'A_handR',98,'k',1.3]],go:.08},RK:{c:'Tendang',a:3,b:27,s:.88,h:[[9,14,'toeR',94,'k',.6]],go:.28},SW:{c:'Sapuan',a:20,b:51,s:1.2,h:[[27,33,'toeL',58,'g',.6]]},
	 S:{c:'Auman',a:4,b:43,s:.85,h:[],wave:17,sp:1},SF:{c:'Terkam',a:3,b:50,s:1.15,h:[[23,31,'A_handR',118,'k',1.6]],go:.17,sp:1},SS:{c:'Sapuan',a:16,b:93,s:1.32,h:[[27,33,'toeL',40,'t',.8],[46,52,'toeL',34,'t',1.2],[64,70,'toeL',68,'k',2]],sp:1},SB:{c:'Pusaran',a:2,b:52,s:1.08,h:[[14,20,'A_handL',42,'t',1.8],[24,31,'A_handR',88,'k',1.6]],tr:3,sp:1},BP:{c:'CakarBangkit',a:1,b:37,s:1,h:[[10,18,'A_handR',64,'u',1.2]],cn:25,n:{P:'RP',K:'RP'},tr:1},BK:{c:'TendangKuda',a:1,b:48,s:1.14,h:[[15,22,'toeR',88,'k',.8]],tr:1.3}},
	 names:{S:'Auman Harimau',SF:'Terkaman Harimau',SS:'Sapuan Pusing',SB:'Pusaran Harimau',BP:'Cakar Bangkit',BK:'Tendang Kuda',SW:'Sapuan',U:'Harimau Berantai'},
	 str:[['P P P P P','Empat cakaran, akhir dengan terkaman'],['P P K P','Tendang lantai: lambung, terus terkam'],['P K K K','Cakar, tendang, sapu, tendang lantai'],['K K K P','Tendang, sapu, tendang lantai, terkam'],['K P P P','Tendang, cakar, cakar, cakar lambung']],
	 sup:{n:10,dmg:330,seq:[['Cakar',4,26,1.45,[[10,'A_handR'],[23,'A_handL']]],['Cakar',30,43,1.4,[[38,'A_handR']]],['Tendang',4,16,1.3,[[11,'toeR']]],['Sapuan',23,35,1.4,[[30,'toeL']]],['Cakar',4,26,1.55,[[10,'A_handR'],[23,'A_handL']]],['Cakar',30,43,1.4,[[38,'A_handR']]],['Cakar',43,54,1.3,[[50,'A_handL']]],['Terkam',14,50,1.05,[[27,'A_handR']]]]}};
// the sun's man fights with two sticks: he lands from further out, and each blow weighs a little less
CHARS.apolaki={name:'Apolaki',tag:'The Sun Warrior',style:'Arnis Sinawali',file:'apolaki.glb',idle:'ArnisIdle',charge:['Sinag',12],intro:['Saludo',10,82,.58],win:['Tagumpay',0,228,.5,144],col:'#ffd95e',scale:1,walk:.124,run:.345,pow:.84,
	 m:{P1:{c:'Sinawali',a:3,b:21,s:.90,h:[[8,13,'A_handR',36,'l',1.1]],cn:14,n:{P:'P2',K:'PK'}},P2:{c:'Sinawali',a:15,b:34,s:1.05,h:[[21,26,'A_handL',40,'m',1.1]],cn:28,n:{P:'P3',K:'PPK'}},P3:{c:'Sinawali',a:29,b:48,s:1.1,h:[[36,41,'A_handR',52,'m',1.2]],cn:43,n:{P:'P4',K:'K2'}},P4:{c:'Sinawali',a:43,b:68,s:1,h:[[48,54,'A_handL',58,'u',1.3]],cn:57,n:{P:'RP',K:'RP'}},
	 PK:{c:'Sipa',a:4,b:26,s:1.05,h:[[9,14,'toeR',58,'m',.5]],cn:15,n:{P:'P3',K:'K2'}},PPK:{c:'Ikot',a:2,b:42,s:1.15,h:[[11,17,'toeL',62,'u',1]],cn:28,n:{P:'RP',K:'RP'}},
	 K1:{c:'Sipa',a:2,b:26,s:.92,h:[[9,14,'toeR',62,'m',.5]],cn:15,n:{K:'K2',P:'P2'}},K2:{c:'Sikaran',a:3,b:36,s:1.2,h:[[15,21,'toeR',78,'h',.6]],cn:26,n:{K:'K3',P:'P3'}},K3:{c:'Ikot',a:2,b:42,s:1.2,h:[[11,17,'toeL',66,'u',1]],cn:28,n:{P:'RP',K:'RP'}},
	 RP:{c:'Lundag',a:7,b:50,s:1.22,h:[[24,31,'A_handR',94,'k',1.4]],go:.08},RK:{c:'Sikaran',a:3,b:37,s:1.05,h:[[15,21,'toeR',94,'k',.7]],go:.24},SW:{c:'Ikot',a:1,b:40,s:1.05,h:[[11,17,'toeL',56,'g',.7]]},
	 S:{c:'Sinag',a:4,b:43,s:.85,h:[],wave:18,sp:1},SF:{c:'Lundag',a:3,b:50,s:1.15,h:[[24,31,'A_handR',116,'k',1.7]],go:.17,sp:1},SS:{c:'Sinawali',a:3,b:68,s:1.32,h:[[8,13,'A_handR',28,'t',1.2],[21,26,'A_handL',28,'t',1.2],[36,41,'A_handR',34,'t',1.4],[48,54,'A_handL',58,'k',1.9]],go:.06,sp:1},SB:{c:'Ribut',a:2,b:57,s:1.1,h:[[12,15,'A_handL',28,'t',2],[18,21,'A_handR',28,'t',2],[24,27,'A_handL',30,'t',2],[30,35,'A_handR',56,'k',2.2]],tr:.9,sp:1},BP:{c:'Tusok',a:1,b:39,s:1.02,h:[[12,20,'A_handR',70,'h',1.9]],tr:2.2},BK:{c:'SipaLipad',a:1,b:52,s:1.14,h:[[17,27,'toeR',86,'k',.8]],tr:4}},
	 names:{S:'Sinag ng Araw',SF:'Lundag Araw',SS:'Sinawali Penuh',SB:'Ribut Araw',BP:'Tusok Kembar',BK:'Sipa Lipad',SW:'Ikot',U:'Walong Sinag'},
	 str:[['P P P P P','Empat pukulan baton, akhir dengan lompatan'],['P P K P','Baton, pusing rendah: lambung, terus lompat'],['P K K K','Baton, tendang, tumit pusing, pusing rendah'],['K K P P','Tendang, tumit pusing, dua pukulan baton'],['K P P P','Tendang, tiga pukulan baton, lambung']],
	 sup:{n:10,dmg:330,seq:[['Sinawali',4,26,1.45,[[10,'A_handR'],[23,'A_handL']]],['Sinawali',31,43,1.4,[[38,'A_handR']]],['Sipa',4,16,1.3,[[11,'toeR']]],['Sikaran',9,24,1.35,[[17,'toeR']]],['Sinawali',4,26,1.55,[[10,'A_handR'],[23,'A_handL']]],['Sinawali',31,43,1.4,[[38,'A_handR']]],['Sinawali',43,55,1.3,[[50,'A_handL']]],['Lundag',14,50,1.05,[[27,'A_handR']]]]}};
// stun and guard ticks, shove, freeze, how much guard it eats. t rapid, l light, m medium, h heavy, k knockdown, u launch, g goes under a guard
const KIND={t:{stun:20,blk:12,push:.05,stop:2,gd:8},l:{stun:20,blk:13,push:.09,stop:2,gd:10},m:{stun:25,blk:16,push:.13,stop:4,gd:16},h:{stun:32,blk:20,push:.22,stop:6,gd:26},k:{stun:0,blk:22,push:.26,stop:8,gd:30},u:{stun:0,blk:20,push:.10,stop:6,gd:24},g:{stun:0,blk:0,push:.12,stop:6,gd:0},G:{stun:0,blk:20,push:.2,stop:4,gd:30}};
// stamina: five skills' worth. It starts to come back a little after the last one, and not while he is attacking
export const SMX=100,SC=20,SB_=.20,SW_=50;
export const HP=1300,GAP=3.3,// a hold is two clips on one clock. d = how far apart they stand by frame, at = frames that land, out = where he lets go, miss = frame to recover from if he grabs air
HOLD={shwe:{clip:'Held',at:[21,33],ys:[8.3,8.3],out:40,miss:41,end:42,rel:0,cam:[13,7.4,6.3],d:[[0,4.8],[16,4.7],[20.5,5.85],[23,5.85],[28,4.75],[30,4.7],[33,5.6],[99,5.6]]},
maha:{clip:'Climbed',at:[33,46],ys:[8.7,7.9],out:50,miss:66,end:62,rel:50,cam:[17.5,8.4,6.5],d:[[0,4.4],[11,4.0],[24,4.1],[33,4.55],[41,4.25],[43,4.25],[46,4.6],[57,4.8],[99,4.8]]}},grip=(G,c)=>{let i=1;while(G[i][0]<c)i++;const[a,x]=G[i-1],[b,y]=G[i];return x+(y-x)*(c-a)/(b-a)};// how far the slide has carried him by tick t: he sinks first, shoots, then the drag brakes him
const GLIDE=t=>{const w=Math.max(0,Math.min(1,(t-1.5)/20));return 5.7*(1-(1-w**1.35)**2.5)};const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=a=>{while(a>Math.PI)a-=6.283185307;while(a<-Math.PI)a+=6.283185307;return a};
export const NONE={mx:0,mz:0,P:0,K:0,S:0,U:0,B:0,E:0};
export const inRing=p=>{let hit=0;const c=(a,l)=>Math.abs(a)>l?(hit=1,Math.sign(a)*l):a;p.x=c(p.x,18.6);p.z=c(p.z,17.6);const s=Math.abs(p.x)+Math.abs(p.z)-26.5;if(s>0){hit=1;p.x-=Math.sign(p.x)*s/2;p.z-=Math.sign(p.z)*s/2}return hit};
export class Fight{
 constructor(a,b,tab,ev){this.tab=tab;this.ev=ev||(()=>{});this.f=[this.mk(a,1),this.mk(b,-1)];this.w=[];this.round=1;this.start()}
 mk(id,s){return{id,C:CHARS[id],side:s,wins:0,meter:0}}
 start(){this.w=[];this.t=0;this.time=90*60;this.stop=0;this.slow=0;this.phase='intro';this.pt=0;for(const f of this.f){Object.assign(f,{x:0,z:f.side*6.2,y:0,vy:0,yaw:f.side>0?Math.PI:0,vx:0,vz:0,ph:0,hp:HP,red:HP,gd:100,sm:SMX,sw:0,st:'idle',clip:f.C.idle,cf:0,cs:.5,loop:1,bl:0,blend:8,t:0,mv:null,done:0,combo:0,cdm:0,cd:0,jug:0,gr:null,buf:[],inv:0,sup:null,lock:0,lw:0,held:{},B:0,bt:99,pv:0,pd:[0,0]});this.set(f,'intro',f.C.intro[0],f.C.intro[1],f.C.intro[3],0,1)}}
 set(f,st,clip,cf,cs,loop=0,blend=5){f.ser=(f.ser|0)+1;f.bl=0;f.blend=blend;f.st=st;f.clip=clip;if(cf!=null)f.cf=cf;f.cs=cs;f.loop=loop;f.t=0}
 idle(f,bl=8){f.mv=null;f.vx=f.vz=0;this.set(f,'idle',f.C.idle,0,.5,1,bl)}
 fw(f){return[Math.sin(f.yaw),Math.cos(f.yaw)]}
 to(f,o){return Math.atan2(o.x-f.x,o.z-f.z)}
 dist(f,o){return Math.hypot(o.x-f.x,o.z-f.z)}
 turn(f,a,r){const d=wrap(a-f.yaw);f.yaw=wrap(f.yaw+cl(d,-r,r))}
 pel(f,c,i){return this.tab[f.id][c].at(i,'pelvis')}
 limb(f,b){const T=this.tab[f.id][f.clip],p=T.at(f.cf,b),q=T.at(f.cf,'pelvis'),l=p[0]-q[0],z=p[2]-q[2],s=Math.sin(f.yaw),c=Math.cos(f.yaw);return[f.x+c*l+s*z,p[1]+f.y,f.z-s*l+c*z]}
 step(I){if(this.stop>0){this.stop--;this.f.forEach((f,i)=>this.read(f,I[i]));return}
  this.t++;this.pt++;
  if(this.phase==='intro'){for(const f of this.f)this.adv(f);if(this.pt===70)this.ev('round',this.round);if(this.pt>=136){this.phase='fight';this.pt=0;this.ev('fight');for(const f of this.f)this.idle(f,12)}return}
  const live=this.phase==='fight';if(live&&this.time>0&&!this.f.some(f=>f.sup)){this.time--;if(!this.time)this.end()}
  this.f.forEach((f,i)=>{this.read(f,live?I[i]:NONE);this.act(f,this.f[1-i],live?I[i]:NONE)});
  this.f.forEach((f,i)=>this.hits(f,this.f[1-i]));this.waves();this.bodies();
  for(const f of this.f){if(f.red>f.hp&&!['hit','air','fall'].includes(f.st))f.red=Math.max(f.hp,f.red-10);if(f.cd>0&&--f.cd===0){f.combo=0;f.cdm=0}if(f.st!=='block'&&f.st!=='guard'&&f.st!=='stun')f.gd=Math.min(100,f.gd+.28);if(f.sw>0)f.sw--;else if(f.st!=='att'&&!f.sup&&!f.gr)f.sm=Math.min(SMX,f.sm+SB_)}
  if(this.phase==='ko'&&this.pt===78)for(const f of this.f)if(f.hp>0&&this.win===f){f.inv=999;f.fin=Math.max(this.f[0].wins,this.f[1].wins)>=2&&this.f[0].wins!==this.f[1].wins;
    // he turns to face open floor, so the camera has room in front of him
    const o=this.f.find(q=>q!==f);let best=-1e9;for(let k=0;k<16;k++){const a=k*Math.PI/8,x=f.x+Math.sin(a)*12,z=f.z+Math.cos(a)*12,q={x,z};let c=-Math.abs(wrap(a-f.yaw-.9))*.8-Math.hypot(x,z)*.12-(inRing(q)?4:0);for(const t of[.35,.6,.85])c-=Math.max(0,5-Math.hypot(f.x+(x-f.x)*t-o.x,f.z+(z-f.z)*t-o.z))*1.5;if(c>best){best=c;f.wy=wrap(a)}}
    this.set(f,'win',f.C.win[0],f.fin?0:f.C.win[1],f.C.win[3],0,14);this.ev('cele',f,f.fin)}
  if(this.phase==='ko'&&this.pt>=230)this.next()}
 end(ko){if(this.phase!=='fight')return;const[a,b]=this.f;this.win=a.hp===b.hp?null:a.hp>b.hp?a:b;this.phase='ko';this.pt=0;if(this.win)this.win.wins++;else{a.wins++;b.wins++}this.slow=ko?66:0;this.ev(ko?'ko':'time',this.win)}
 next(){const[a,b]=this.f;if(Math.max(a.wins,b.wins)>=2&&a.wins!==b.wins){this.phase='over';this.ev('over',a.wins>b.wins?a:b);return}if(a.wins>=2&&b.wins>=2)a.wins=b.wins=1;this.round++;this.start();this.ev('next')}
 read(f,i){for(const k of['U','S','E','K','P'])if(i[k]&&!f.held[k]){if(f.buf.length>3)f.buf.shift();f.buf.push([k,f.st==='att'?46:20])};f.held={P:i.P,K:i.K,S:i.S,U:i.U,E:i.E};f.buf=f.buf.filter(b=>b[1]-->0);f.bt=i.B?(f.B?f.bt+1:0):99;f.B=i.B;f.np=i.np}
 // the move a fresh press asks for, given how he is moving
 pick(f,o,i){while(f.buf.length){const k=f.buf[0][0],m=Math.hypot(i.mx,i.mz),a=this.to(f,o),fwd=m>.3?(i.mx*Math.sin(a)+i.mz*Math.cos(a))/m:0;
   if(k==='U'){if(f.meter>=100)return'U';f.buf.shift();continue}
   if(k==='E')return'E';if(k==='S'){const n=fwd>.5?'SF':fwd<-.5?'SB':m>.3?'SS':'S';if(n==='S'&&this.w.some(w=>w.o===f)){f.buf.shift();continue}if(f.sm<SC){f.buf.shift();this.ev('tired',f);continue}return n}
   if(k==='K'&&i.B)return'SW';if(f.st==='run')return'R'+k;return fwd<-.5?'B'+k:k+'1'}return null}
 go(f,o,n){const m=f.C.m[n],D=this.dist(f,o);if(m.cn)f.buf.shift();else f.buf=[];f.mv=n;if(m.sp){f.sm=Math.max(0,f.sm-SC);f.sw=SW_}f.done=0;f.hitOk=0;f.fired=0;f.vx=f.vz=0;if(m.iv)f.inv=m.iv;this.set(f,'att',m.c,m.a,m.s,0,5);f.last=this.pel(f,m.c,m.a);
  // step in: close just enough ground during the wind-up to reach him
  f.lun=0;if(m.h.length){const h=m.h[0],T=this.tab[f.id][m.c],p=T.at((h[0]+h[1])/2,h[2]),q=T.at(m.a,'pelvis'),re=Math.hypot(p[0]-q[0],p[2]-q[2])+(h[5]||0)*.6+.4,tk=Math.max(3,(h[0]-m.a)/m.s),need=D-re-(m.go||0)*tk-(m.tr||0);if(need>0&&D<re+6.5)f.lun=Math.min(.34,need/tk);f.lt=tk}this.ev('swing',f,n)}
 dodge(f,o,i){let a=Math.hypot(i.mx,i.mz)>.3?Math.atan2(i.mx,i.mz):f.yaw+Math.PI;const r=wrap(a-f.yaw),q=Math.abs(r);f.buf=[];f.mv=null;f.da=a;this.set(f,'dodge',q<.8?'DodgeF':q>2.35?'DodgeB':r>0?'DodgeL':'DodgeR',0,1.08,0,3);f.inv=16;f.pdg=1;this.ev('dash',f)}
 act(f,o,i){if(f.inv>0)f.inv--;if(f.sup){this.superStep(f,o);return}if(f.lock)return;if(f.gr){this.grip(f,o);return}const aim=this.to(f,o),free=['idle','run','guard'].includes(f.st);
  if(this.phase!=='fight'&&free){if(f.st!=='idle')this.idle(f);f.vx*=.8;f.vz*=.8;this.move(f);this.adv(f);return}
  switch(f.st){
  case'idle':case'guard':case'run':{const n=this.pick(f,o,i);if(n){if(n==='U')this.superGo(f,o);else if(n==='E')this.dodge(f,o,i);else{if(n[0]!=='R'||Math.abs(wrap(aim-f.yaw))>1.2)f.yaw=Math.abs(wrap(aim-f.yaw))<2.6?wrap(f.yaw+cl(wrap(aim-f.yaw),-.9,.9)):f.yaw;this.go(f,o,n)}return}
   const m=Math.min(1,Math.hypot(i.mx,i.mz));let tx=0,tz=0;
   if(i.B){if(f.st!=='guard')this.set(f,'guard','Block',1,1.3,0,4);this.turn(f,aim,.24);const s=m>.3?.045/m:0;tx=i.mx*s;tz=i.mz*s}
   else if(f.st==='guard')this.idle(f,6);
   else if(f.st==='run'){if(m<.5||!i.E){this.idle(f,8)}else{this.turn(f,Math.atan2(i.mx,i.mz),.16);const[x,z]=this.fw(f);tx=x*f.C.run;tz=z*f.C.run}}
   else{if(i.E&&m>.5&&f.t>6){this.set(f,'run','Run',f.cf%14,1,1,8);break}this.turn(f,aim,.20);const[x,z]=this.fw(f),b=m>.15?(i.mx*x+i.mz*z)/m:0,s=m>.15?f.C.walk*(b<-.3?.82:1):0;tx=i.mx*s;tz=i.mz*s}
   const k=f.st==='run'?.14:tx||tz?.13:.17;if(f.st!=='run'&&Math.hypot(f.vx,f.vz)<.012&&(tx||tz))f.ph=.93;f.vx+=(tx-f.vx)*k;f.vz+=(tz-f.vz)*k;this.move(f);break}
  case'dodge':{const v=GLIDE(f.t+1)-GLIDE(f.t);f.x+=Math.sin(f.da)*v;f.z+=Math.cos(f.da)*v;this.turn(f,aim,.13);if(f.t>=11&&f.buf.length&&f.buf[0][0]!=='E'){const n=this.pick(f,o,i);if(n&&n!=='U'&&n!=='E'){f.yaw=aim;this.go(f,o,n);return}}if(f.t>=18&&i.E&&Math.hypot(i.mx,i.mz)>.5){const a=Math.atan2(i.mx,i.mz);f.vx=Math.sin(a)*.2;f.vz=Math.cos(a)*.2;f.yaw=a;this.set(f,'run','Run',0,1,1,8)}else if(f.t>=23)this.idle(f,7);break}
  case'att':{const m=f.C.m[f.mv];if(f.t<=(f.lt||0)*.75)this.turn(f,aim,.055);const[x,z]=this.fw(f);if(f.lun&&f.t<=f.lt&&this.dist(f,o)>GAP){f.x+=x*f.lun;f.z+=z*f.lun}if(m.go&&f.t<=(f.lt||20)+2&&this.dist(f,o)>GAP-.2){f.x+=x*m.go;f.z+=z*m.go}
   if(m.g&&!(f.done&&f.hitOk>1)&&f.cf>13&&f.cf<40){const q=HOLD[f.id].miss;this.set(f,'att',m.c,q,.6,0,8);f.done=99;f.last=this.pel(f,m.c,q);f.t=99}
   if(m.wave&&!f.fired&&f.cf>=m.wave){f.fired=1;f.yaw=wrap(f.yaw+cl(wrap(aim-f.yaw),-.5,.5));const[a,b]=this.fw(f);this.w.push({o:f,x:f.x+a*2.4,z:f.z+b*2.4,yaw:f.yaw,t:0,id:f.id});this.ev('wave',f)}
   if(f.buf.length){const k=f.buf[0][0],late=m.cn&&f.cf>=m.cn;
    if(f.hitOk&&f.cf>=(m.cn||m.b*.6)-3){if(k==='U'&&f.meter>=100){this.superGo(f,o);return}if(k==='S'&&!m.sp){const n=this.pick(f,o,i);if(n&&f.C.m[n]){f.yaw=aim;this.go(f,o,n);return}}if(k==='E'&&f.hitOk>1){this.dodge(f,o,i);return}}
    if(late&&(k==='P'||k==='K')&&!i.B){const n=m.n[k];f.yaw=wrap(f.yaw+cl(wrap(aim-f.yaw),-.7,.7));this.go(f,o,n);return}}
   if(f.cf>=m.b)this.idle(f,9);break}
  case'block':this.shove(f);if(f.t>=f.stun){f.st='guard';f.t=0;if(!i.B)this.idle(f,6)}break;
  case'hit':this.shove(f);if(f.t>=f.stun)this.idle(f,8);break;
  case'stun':if(f.t>=f.stun)this.idle(f,10);break;
  case'air':this.shove(f,.985);f.y+=f.vy;f.vy-=.034;f.cf=cl(f.vy>0?5+f.t*.25:9+(-f.vy)*4,3,12);f.bl++;f.t++;if(f.y<=0&&f.vy<0){f.y=0;f.vy=0;this.set(f,'fall','Fall',13,1,0,3);f.t=16;f.cd=22;this.ev('land',f)}return;
  case'fall':this.shove(f,.93);if(f.t===19&&!f.jug)this.ev('land',f);if(f.hp>0&&f.t>=(f.held.E||f.buf.some(b=>b[0]==='E')?30:46)){f.inv=60;this.set(f,'getup','GetUp',0,f.held.E?1.35:.95,0,4)}break;
  case'win':this.turn(f,f.wy,.075);break;
  case'getup':this.turn(f,aim,.05);if(f.cf>=29){f.inv=Math.min(f.inv,14);this.idle(f,8)}break}
  this.adv(f)}
 shove(f,d=.87){f.x+=f.pd[0]*f.pv;f.z+=f.pd[1]*f.pv;f.pv*=d}
 move(f){f.x+=f.vx;f.z+=f.vz;const s=Math.hypot(f.vx,f.vz),[x,z]=this.fw(f);f.lf=(f.vx*x+f.vz*z);f.ls=(f.vx*z-f.vz*x);const p0=f.ph;f.ph=(f.ph+s/((f.st==='run'?8.4:(()=>{const l=Math.abs(f.lf),w=Math.abs(f.ls)/(l+Math.abs(f.ls)+1e-6);return(f.lf<0?3.8:4.4)*(1-w)+3.4*w})())*f.C.scale))%1;if(s>.03&&(p0<.40&&f.ph>=.40||p0<.90&&f.ph>=.90))this.ev('foot',f)}
 adv(f){const T=this.tab[f.id][f.clip];f.t++;f.bl++;if(f.st==='run'){f.cf=f.ph*14;return}f.cf+=f.cs;if(f.st==='win'&&f.cf>=f.C.win[2])f.cf-=f.C.win[2]-f.C.win[4];if(f.loop){const L=T.len;f.cf=((f.cf%L)+L)%L}else f.cf=Math.min(f.cf,f.st==='intro'?f.C.intro[2]:f.st==='win'?f.C.win[2]:T.len);
  if(f.st==='att'&&f.mv||f.sup&&f.sup.ph===2){const q=T.at(f.cf,'pelvis'),d=q[2]-f.last[2],[x,z]=this.fw(f);f.last=q;f.x+=x*d;f.z+=z*d}}
 hits(f,o){if(f.st!=='att'||f.sup||f.lock||f.gr||!f.mv)return;const m=f.C.m[f.mv];m.h.forEach((h,n)=>{if(f.done>>n&1||f.cf<h[0]||f.cf>h[1]+1)return;const L=this.limb(f,h[2]),[fx,fz]=this.fw(f),ax=f.x+fx*.6,az=f.z+fz*.6;
   // nearest point of the blow's path (hip to limb) to his centre line
   const dx=L[0]-ax,dz=L[2]-az,l2=dx*dx+dz*dz||1,u=cl(((o.x-ax)*dx+(o.z-az)*dz)/l2,0,1),px=ax+dx*u,pz=az+dz*u;if(Math.hypot(o.x-px,o.z-pz)>1.55+(h[5]||0)||(o.x-f.x)*fx+(o.z-f.z)*fz<0)return;if(L[1]<o.y-1.5||L[1]>o.y+11.5)return;
   if(['fall','getup'].includes(o.st)||o.lock||this.phase!=='fight')return;if(o.inv>0){if(o.st==='dodge'&&o.pdg){o.pdg=0;o.meter=cl(o.meter+14,0,100);this.slow=Math.max(this.slow,16);this.ev('pdodge',o)}return}
   f.done|=1<<n;this.strike(f,o,h[3],h[4],[px+(L[0]-px)*.4,cl(L[1],o.y+1,o.y+9.6),pz+(L[2]-pz)*.4],m.sp)})}
 strike(f,o,dm,kd,p,sp){const K=KIND[kd],toF=this.to(o,f),dir=[-Math.sin(toF),-Math.cos(toF)];this.stop=K.stop;f.hitOk=1;
  const front=Math.abs(wrap(toF-o.yaw))<1.35,up=(o.st==='guard'||o.st==='block'||o.st==='idle'&&o.B)&&o.B&&front&&o.y<=0;
  if(up&&kd!=='g'){
   if(o.bt<=9&&!o.np&&o.st!=='block'){if(sp!==2){f.mv=null;f.stun=52;f.buf=[];this.set(f,'stun','Stun',0,.5,1,5)}o.meter=cl(o.meter+18,0,100);this.stop=9;o.gd=Math.min(100,o.gd+25);this.ev('parry',o,p);return}
   o.yaw=toF;o.pd=dir;o.pv=K.push*1.3;o.gd-=K.gd;this.set(o,'block','Block',4,.4,0,2);o.stun=K.blk;if(sp||kd==='k'){o.hp=Math.max(1,o.hp-dm*.1);o.red=Math.max(o.red,o.hp)}f.meter=cl(f.meter+dm*.05,0,100);o.meter=cl(o.meter+dm*.05,0,100);
   if(o.gd<=0){o.gd=60;o.stun=70;this.set(o,'stun','Stun',0,.5,1,5);this.ev('gbreak',o,p)}else this.ev('block',o,p,kd);return}
  f.hitOk=2;if(o.cd<=0){f.combo=0;f.cdm=0;o.red=o.hp}f.combo++;if(kd==='G'){f.combo--;const g=f.C.m[f.mv].g;if(o.st==='air'||!this.tab[o.id][HOLD[f.id].clip]){kd='k';dm=g[0]+g[1];f.combo++}else{this.clinch(f,o,g,toF,sp);this.ev('grab',f,p);return}}const s=Math.max(.3,Math.pow(.88,f.combo-1))*f.C.pow*(o.st==='att'?1.15:1),d=Math.round(dm*s);o.hp=Math.max(0,o.hp-d);f.cdm+=d;o.cdf=f;f.meter=cl(f.meter+d*.11,0,100);o.meter=cl(o.meter+d*.07,0,100);const cnt=o.st==='att'&&o.mv;this.hurt(f,o,kd,p,dir,toF);this.ev('hit',o,p,kd,f,cnt)}
 hurt(f,o,kd,p,dir,toF){const K=KIND[kd],juggled=o.st==='air';o.mv=null;o.buf=[];o.sup=null;o.vx=o.vz=0;o.pd=dir;o.pv=K.push;o.yaw=toF;f.cd=0;
  if(kd==='u'&&!juggled||juggled&&o.jug<4&&kd!=='k'&&o.hp>0){o.jug=juggled?o.jug+1:1;o.vy=juggled?.36-.03*o.jug:.60;o.pv=juggled?.10:.12;if(!juggled){o.y=.05}this.set(o,'air','Fall',5,0,0,3);o.cd=90}
  else if(kd==='k'||kd==='g'||kd==='u'||juggled||o.hp<=0){if(juggled){o.vy=-.25;o.pv=.24;this.set(o,'air','Fall',9,0,0,3);o.jug=9}else{o.y=0;o.jug=0;o.pv=kd==='g'?.13:.26;this.set(o,'fall','Fall',kd==='g'?6:2,1.05,0,3)}o.cd=40}
  else{const hi=p[1]>6.2;o.stun=K.stun;this.set(o,'hit',hi?'HitHigh':'HitLow',1,.95*17/K.stun,0,2);o.cd=K.stun+4}
  if(o.hp<=0)this.end(1)}
 // both hands behind his head: the two clips run on one clock, his feet a fixed way in front of the grabber's
 clinch(f,o,g,toF,sp){f.gr={h:0,g,sp};f.inv=99;f.cs=f.id==='maha'?.92:1.05;f.buf=[];o.mv=null;o.buf=[];o.vx=o.vz=o.pv=0;o.y=0;o.vy=0;o.lock=1;o.yaw=toF;f.yaw=wrap(toF+Math.PI);o.cd=120;f.mvx=f.mv;this.set(o,'held',HOLD[f.id].clip,f.cf,0,0,5)}
 grip(f,o){const G=f.gr,[x,z]=this.fw(f);this.adv(f);const Z=HOLD[f.id];o.cf=Math.min(Z.end,f.cf);o.bl++;o.t++;o.yaw=wrap(f.yaw+Math.PI);const d=grip(Z.d,f.cf)+this.pel(f,f.clip,f.cf)[2]*-1-this.pel(o,Z.clip,o.cf)[2],k=G.t=Math.min(1,(G.t||0)+.14);o.x+=(f.x+x*d-o.x)*k;o.z+=(f.z+z*d-o.z)*k;if(inRing(o)){f.x=o.x-x*d;f.z=o.z-z*d}
  if(G.h>1){if(f.cf>=Z.rel)this.drop(f,o,x,z,[o.x,Z.ys[1],o.z]);return}
  if(f.cf>=Z.at[G.h]){const n=G.h++,last=n===1,p=f.id==='maha'?[o.x-x*.25,Z.ys[n],o.z-z*.25]:[f.x+x*d*.5,Z.ys[n],f.z+z*d*.5];let e=0;if(this.phase==='fight'){f.combo++;e=Math.max(1,Math.round(G.g[n]*Math.max(.5,Math.pow(.93,f.combo-1))*f.C.pow));o.hp=Math.max(0,o.hp-e);f.cdm+=e;f.meter=cl(f.meter+e*.11,0,100);o.meter=cl(o.meter+e*.07,0,100)}
   this.stop=last?10:6;const out=last||o.hp<=0;if(!last&&out){f.last=this.pel(f,f.clip,Z.out);f.cf=Z.out}if(out&&!(last&&Z.rel))this.drop(f,o,x,z,p);if(e)this.ev('hit',o,p,out?'k':'h',f,0)}}
 drop(f,o,x,z,p){const Z=HOLD[f.id];f.gr=null;f.inv=8;f.hitOk=2;o.lock=0;f.done=99;this.hurt(f,o,'k',p,[x,z],wrap(f.yaw+Math.PI));if(Z.rel){f.cs=1.1;this.set(o,'fall','Fall',6,1.05,0,8);o.t=4}}
 waves(){for(const w of this.w){const o=this.f.find(q=>q!==w.o);w.yaw=wrap(w.yaw+cl(wrap(Math.atan2(o.x-w.x,o.z-w.z)-w.yaw),-.008,.008));w.x+=Math.sin(w.yaw)*.36;w.z+=Math.cos(w.yaw)*.36;w.t++;if(!w.dead&&Math.hypot(w.x-o.x,w.z-o.z)<1.9&&o.y<4&&!o.lock&&!['fall','getup'].includes(o.st)&&this.phase==='fight'){if(o.inv>0){if(o.st==='dodge'&&o.pdg){o.pdg=0;o.meter=cl(o.meter+14,0,100);this.slow=Math.max(this.slow,14);this.ev('pdodge',o)}}else{w.dead=1;const h=w.o.hitOk;this.strike(w.o,o,78,w.id==='maha'?'k':'h',[w.x,w.id==='maha'?2.6:5.6,w.z],2);w.o.hitOk=h||1;this.ev('wend',w)}}if(Math.hypot(w.x,w.z)>27||w.t>120)w.dead=1}
  if(this.w.length>1&&Math.hypot(this.w[0].x-this.w[1].x,this.w[0].z-this.w[1].z)<2&&!this.w[0].dead&&!this.w[1].dead){this.w.forEach(w=>w.dead=1);this.ev('clash',this.w[0])}this.w=this.w.filter(w=>!w.dead)}
 bodies(){const[a,b]=this.f,lo=['fall','getup'],G=lo.includes(a.st)||lo.includes(b.st)?2.3:GAP;for(let k=0;k<(a.gr||b.gr?0:2);k++){let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d<.01){dx=.01;d=.01}if(d<G&&Math.abs(a.y-b.y)<6){const p=(G-d)/2/d;a.x-=dx*p;a.z-=dz*p;b.x+=dx*p;b.z+=dz*p}for(const f of this.f)if(inRing(f)&&f.pv>.12){f.pv*=-.3;this.ev('wall',f)}}}
 superGo(f,o){f.buf=[];f.meter=0;f.mv=null;f.sup={ph:0,t:0,i:0,n:0};f.inv=999;f.yaw=this.to(f,o);this.set(f,'att',...(f.C.charge||[f.C.intro[0],f.id==='shwe'?12:14]),.32,0,6);this.stop=0;this.w=[];this.ev('super',f);if(!o.sup)o.lock=2}
 superStep(f,o){const s=f.sup;s.t++;const aim=this.to(f,o);
  if(s.ph===0){this.adv(f);if(s.t>=50){s.ph=1;s.t=0;o.lock=0;f.yaw=aim;this.set(f,'run','Run',0,1,1,5);this.ev('dash',f)}return}
  if(s.ph===1){this.turn(f,aim,.09);const[x,z]=this.fw(f);f.x+=x*.52;f.z+=z*.52;f.ph=(f.ph+.062)%1;f.cf=f.ph*14;f.bl++;const D=this.dist(f,o);if(D<4.6&&o.y<5&&!(o.inv>0||['fall','getup'].includes(o.st))){if(o.B&&['guard','block','idle'].includes(o.st)&&Math.abs(wrap(this.to(o,f)-o.yaw))<1.35){f.sup=null;f.inv=0;o.gd=Math.max(5,o.gd-45);this.go(f,o,'P5'in f.C.m?'P5':'P4');return}s.ph=2;s.t=0;o.lock=1;o.y=0;o.vy=0;o.mv=null;o.yaw=wrap(f.yaw+Math.PI);s.base=o.hp;f.combo=0;f.cdm=0;this.set(o,'hit','HitHigh',1,.3,0,2);o.stun=99;this.seg(f)}else if(s.t>44){f.sup=null;f.inv=0;this.idle(f)}return}
  const q=f.C.sup.seq[s.i];this.adv(f);const[x,z]=this.fw(f);
  if(s.h<q[4].length&&f.cf>=q[4][s.h][0]){const L=this.limb(f,q[4][s.h][1]);s.h++;s.n++;const last=s.n===f.C.sup.n,d=Math.round(f.C.sup.dmg*(last?.28:.72/(f.C.sup.n-1)));o.hp=Math.max(last?0:1,o.hp-d);f.combo=s.n;f.cdm+=d;const p=[o.x-x*.7,Math.min(L[1],8.8),o.z-z*.7];if(last){this.stop=10;o.lock=0;f.sup=null;f.inv=10;f.mv='P4';f.done=99;f.hitOk=0;f.lun=0;f.lt=0;f.last=this.pel(f,f.clip,f.cf);f.cs=1;o.red=s.base;o.cd=1;this.hurt(f,o,'k',p,[x,z],wrap(f.yaw+Math.PI));o.pv=.36;this.set(f,'att',f.clip,f.cf,.95,0,1);f.mv='END'}else{this.stop=2;this.set(o,'hit',s.n%2?'HitHigh':'HitLow',2,.5,0,2);o.stun=99;o.cd=60}this.ev('shit',o,p,s.n,f,last);if(last)return}
  o.x+=(f.x+x*3.7-o.x)*.35;o.z+=(f.z+z*3.7-o.z)*.35;if(inRing(o)){f.x=o.x-x*3.7;f.z=o.z-z*3.7}
  if(f.cf>=q[2]&&s.i<f.C.sup.seq.length-1){s.i++;this.seg(f)}}
 seg(f){const q=f.C.sup.seq[f.sup.i];f.sup.h=0;this.set(f,'att',q[0],q[1],q[3],0,3);f.last=this.pel(f,q[0],q[1])}
}
for(const c of Object.values(CHARS)){const q=c.sup.seq.at(-1);c.m.END={c:q[0],a:q[1],b:q[2],s:1,h:[]}}
// ---- the machine opponent. re = ticks to react, blk/ev = how often it guards or slips a blow, ag = how often it opens up, cb = how surely it carries a string on,
// pn = how surely it answers a miss, br = how often it goes under a guard
export class Cpu{constructor(lv){this.lv=lv;this.p=[{re:10,blk:.42,ev:.10,ag:.55,cb:.55,sp:.5,pn:.25,br:.25},{re:6,blk:.58,ev:.20,ag:.95,cb:.8,sp:.9,pn:.6,br:.55},{re:2,blk:.60,ev:.33,ag:1.6,cb:.97,sp:1,pn:.92,br:.85}][lv];this.q=[];this.g=0;this.cir=1}
 think(F,i){const f=F.f[i],o=F.f[1-i],p=this.p,R=Math.random;if(this.q.length){const z=this.q[0];if(--z.n<=0)this.q.shift();return z.i}
  const D=F.dist(f,o),a=F.to(f,o),dir=(b,m=1)=>({mx:Math.sin(a+b)*m,mz:Math.cos(a+b)*m}),I={...NONE},om=o.mv&&o.C.m[o.mv],free=['idle','guard','run'].includes(f.st);
  const go=(x,n=2)=>{if(x.S&&f.sm<SC)x=D<6.6?(R()<.62?{K:1}:{P:1}):{};this.q=[{n,i:{...NONE,...x}},{n:2,i:NONE}];return this.q[0].i};
  if(f.st==='att'&&f.mv&&!f.sup){const m=f.C.m[f.mv];if(this.cm!==f.ser&&(f.hitOk||this.lv<2&&R()<.02)&&m.cn&&f.cf>=m.cn-6){this.cm=f.ser;if(R()<p.cb){const hit=o.st==='hit'||o.st==='air';if(f.meter>=100&&hit&&f.combo>=3&&o.st!=='air'&&R()<p.sp)return go({U:1});if(hit&&f.combo>=3&&R()<.5)return go({S:1,...dir(0)});return go(f.mv==='P2'&&hit&&R()<.5||R()<.3?{K:1}:{P:1})}}
   if(!m.cn&&!m.sp&&f.hitOk>1&&this.cm!==f.ser&&f.meter>=100&&o.st==='hit'){this.cm=f.ser;return go({U:1})}return I}
  if((f.st==='fall')&&f.t>24&&R()<.1*this.lv)return go({E:1});
  const W=F.w.find(w=>w.o!==f&&Math.hypot(w.x-f.x,w.z-f.z)<9),spent=o.st==='att'&&om&&!o.sup&&(om.h.length?o.cf>om.h.at(-1)[1]+2:o.cf>om.wave+3)||o.st==='stun',A=o.st==='att'&&!spent&&D<9.5&&om||o.sup&&o.sup.ph===1;
  if(spent&&free&&D<9&&this.sn!==o.ser){this.sn=o.ser;if(R()<p.pn)return o.st==='stun'&&f.meter>=100?go({U:1}):D<6.4?go(o.st==='stun'||R()<.6?{P:1}:{K:1}):go({S:1,...dir(0)})}
  if(A||W){const id=W||o.ser;if(this.see!==id){this.see=id;const u=R();this.plan=o.mv==='SW'?'ev':u<p.ev||o.sup&&u<p.ev*2?'ev':u<p.ev+p.blk?'blk':'none';this.w8=p.re*(.6+.7*R())|0;this.sd=R()<.5?1:-1;this.np=R()<[.96,.90,.78][this.lv]}
   if(this.w8>0)this.w8--;else if(this.plan==='ev'){this.plan='none';this.q=[{n:3,i:{...NONE,E:1,...dir(this.sd*1.5)}},{n:9,i:{...NONE,...dir(this.sd*1.2)}},{n:2,i:{...NONE,P:1}}];return this.q[0].i}else if(this.plan==='blk'){I.B=1;I.np=this.np;return I}}
  if(!free)return I;const dn=['fall','getup'].includes(o.st),r=R(),hot=['block','guard'].includes(o.st)||o.B;
  if(f.meter>=100&&D<11&&D>4&&!dn&&!hot&&o.st!=='dodge'&&r<p.sp*.035)return go({U:1});
  if(o.st==='air'&&D<7&&r<p.cb*.4)return go(R()<.6?{P:1}:{K:1});
  if(hot&&D<6.2&&r<p.br*.09)return R()<.7?(this.q=[{n:2,i:{...NONE,B:1}},{n:2,i:{...NONE,B:1,K:1}},{n:2,i:NONE}],this.q[0].i):(this.q=[{n:3,i:{...NONE,E:1,...dir(this.cir*1.45)}},{n:10,i:NONE},{n:2,i:{...NONE,K:1}}],this.q[0].i);
  const T=p.ag*.085;if(!dn){if(D<5.6&&r<T){const s=R(),u=R()<.24?dir(2.9*this.cir):{};return s<.52?go({P:1,...u}):s<.82?go({K:1,...u}):s<.92?go({S:1,...dir(R()<.5?2.7:1.5*this.cir)}):(this.q=[{n:2,i:{...NONE,B:1}},{n:2,i:{...NONE,B:1,K:1}}],this.q[0].i)}
   if(D<9&&r<T*.55){const s=R();return s<.4?go({K:1}):s<.7?go({P:1}):go({S:1,...dir(0)})}if(D>=9&&D<17&&r<T*.18)return go({S:1})}
  if(D>10&&!dn&&(this.rn||r<.03+.02*this.lv)){this.rn=D>7.5;const m={...NONE,E:1,...dir(.25*this.cir)};if(D<8.6){this.rn=0;return go({...m,[R()<.5?'P':'K']:1})}return m}this.rn=0;
  if(this.g>0){this.g--;return{...NONE,...dir(this.b,this.m)}}
  if(R()<.35)this.cir*=-1;const s=R(),want=dn?6.8:5;this.m=1;if(D>want+2.5)this.b=.35*this.cir*R();else if(D<want-.8)this.b=s<.4?2.6*this.cir:1.6*this.cir;else{this.b=(s<.55?1.45:s<.8?.7:2.3)*this.cir;this.m=s>.92?0:1}this.g=([14,10,7][this.lv]+R()*16)|0;return{...NONE,...dir(this.b,this.m)}}}
