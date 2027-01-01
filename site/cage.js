// The cage: eight sides standing just outside the line the fighters are held to. Wire below as in MMA, two ropes above as in Muay Thai and boxing, a red and a blue side.
// Four draws in all: the deck, the pads and ropes, the wire, the lettering and lights. The hall floor is a picture.
import*as T from'three';
const A=20.6,K8=Math.PI/4,TN=Math.tan(Math.PI/8),HB=6.3,HP=9.3;
export function makeCage(pic,cut,floorOn){
 const G=new T.Group;G.name='cage';const std=o=>new T.MeshStandardMaterial(o);
 // the deck, one flat piece seen from above
 const oct=(r,y)=>{const g=new T.BufferGeometry,P=[],U=[],I=[];P.push(0,y,0);U.push(.5,.5);for(let i=0;i<8;i++){const a=(i+.5)*K8,c=r/Math.cos(K8/2);P.push(Math.sin(a)*c,y,Math.cos(a)*c);U.push(.5+Math.sin(a)*c/58,.5-Math.cos(a)*c/58);I.push(0,i+1,(i+1)%8+1)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g};
 const dm=std({name:'ar_canvas',map:pic('deck.webp',true),color:new T.Color(.44,.46,.50),roughness:.93,metalness:0,envMapIntensity:.24}),deck=new T.Mesh(oct(29,0),dm);deck.name='Deck';deck.receiveShadow=true;deck.renderOrder=2;floorOn(dm,1);G.add(deck);
 // solids: position, normal, colour
 const P=[],N=[],C=[];const quad=(a,b,c,d,k)=>{const u=b.map((x,i)=>x-a[i]),v=d.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;for(const p of[a,b,c,a,c,d]){P.push(...p);N.push(n[0]/l,n[1]/l,n[2]/l);C.push(...k)}};
 // on side i: s along it, y up, o outward
 const at=(i,s,y,o)=>{const a=i*K8,S=Math.sin(a),Q=Math.cos(a);return[S*(A+o)+Q*s,y,Q*(A+o)-S*s]};
 const BLK=[.030,.032,.038],GRY=[.075,.08,.092],RED=[.42,.022,.018],BLU=[.022,.075,.40],GLD=[.62,.33,.05],WHT=[.46,.48,.50];
 // a padded bar from s0 to s1: a section of n sides
 const bar=(i,s0,s1,y,o,r,k,n=6,sq=1)=>{const w=j=>[y+Math.cos((j+.5)/n*Math.PI*2)*r*sq,o+Math.sin((j+.5)/n*Math.PI*2)*r];for(let j=0;j<n;j++){const[a,b]=w(j),[c,d]=w(j+1);quad(at(i,s0,a,b),at(i,s1,a,b),at(i,s1,c,d),at(i,s0,c,d),k)}};
 const side=i=>i===2?BLU:i===6?RED:BLK,L=A*TN;
 for(let i=0;i<8;i++){bar(i,-L,L,HB,.12,.30,side(i)===BLK?BLK:side(i),6,1.15);bar(i,-L,L,.24,.10,.34,BLK,4,1);
  // the ropes, wrapped in the middle of each side
  for(const[y,k]of[[7.45,i%2?WHT:GLD],[8.55,WHT]]){bar(i,-L,L,y,.10,.13,k,5);bar(i,-1.5,1.5,y,.10,.20,BLK,6)}
  // a strut halfway, and two gates
  bar_(i,0);if(i===1||i===5){for(const s of[-2.3,2.3])bar_(i,s,.16);bar(i,-2.3,2.3,5.55,.16,.12,GRY,4)}}
 function bar_(i,s,r=.11){const c=[[-r,-r],[r,-r],[r,r],[-r,r]];for(let j=0;j<4;j++){const p=c[j],q=c[(j+1)%4];quad(at(i,s+q[0],.3,.2+q[1]),at(i,s+p[0],.3,.2+p[1]),at(i,s+p[0],HB,.2+p[1]),at(i,s+q[0],HB,.2+q[1]),GRY)}}
 // corner pads: six-sided, a flat face to the ring. Blue pair by the blue side, red pair by the red
 const PK=i=>i===1||i===2?BLU:i===5||i===6?RED:BLK,R1=A/Math.cos(K8/2);
 for(let i=0;i<8;i++){const a=(i+.5)*K8,S=Math.sin(a),Q=Math.cos(a),k=PK(i),c=(o,s,y)=>[S*(R1+o)+Q*s,y,Q*(R1+o)-S*s],H=[[-.62,-.62],[-.62,.62],[.05,1.0],[.85,.7],[.85,-.7],[.05,-1.0]];
  for(let j=0;j<6;j++){const p=H[j],q=H[(j+1)%6];quad(c(...q,0),c(...p,0),c(...p,HP),c(...q,HP),k);quad(c(...q,HP),c(...p,HP),c(p[0]*.8,p[1]*.8,HP+.22),c(q[0]*.8,q[1]*.8,HP+.22),GLD)}quad(c(-.5,-.5,HP+.22),c(-.5,.5,HP+.22),c(.68,.56,HP+.22),c(.68,-.56,HP+.22),k)}
 // steps up to each gate
 for(const i of[1,5])for(let q=0;q<4;q++){const o=8.4+q*.95,y=-.55-q*.62;quad(at(i,-2.2,y,o),at(i,-2.2,y,o+.95),at(i,2.2,y,o+.95),at(i,2.2,y,o),GRY);quad(at(i,-2.2,y-.62,o+.95),at(i,2.2,y-.62,o+.95),at(i,2.2,y,o+.95),at(i,-2.2,y,o+.95),BLK)}
 // the lighting truss over it all
 for(let i=0;i<8;i++){const o=2.5,l=(A+o)*TN;for(const[y,q]of[[25,0],[26.5,0],[25,1.4],[26.5,1.4]])bar(i,-l,l,y,o+q,.14,GRY,4);for(let s=-4;s<4;s++){const x=(s+.5)/4*l,d=l/8;quad(at(i,x-d,25,o),at(i,x-d+.25,25,o),at(i,x+d+.25,26.5,o),at(i,x+d,26.5,o),GRY)}}
 const g=new T.BufferGeometry;for(const[n,a]of[['position',P],['normal',N],['color',C]])g.setAttribute(n,new T.Float32BufferAttribute(a,3));const pm=std({name:'ar_vinyl',vertexColors:true,roughness:.52,metalness:.05,envMapIntensity:.8,clippingPlanes:[cut],side:T.DoubleSide});pm.forceSinglePass=true;const pads=new T.Mesh(g,pm);pads.name='Pads';pads.renderOrder=1;G.add(pads);
 // wire: eight panes, only those beyond the fighters
 {const P=[],U=[];for(let i=0;i<8;i++){const a=at(i,-L,.3,.12),b=at(i,L,.3,.12),c=at(i,L,HB,.12),d=at(i,-L,HB,.12),u=L*2/2.1,v=(HB-.3)/2.1;P.push(...a,...b,...c,...a,...c,...d);U.push(0,0,u,0,u,v,0,0,u,v,0,v)}
 const w=pic('wire.webp',true);w.wrapS=w.wrapT=T.RepeatWrapping;w.anisotropy=1;const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));const m=new T.MeshBasicMaterial({name:'wire',map:w,color:new T.Color(.17,.18,.20),transparent:true,depthWrite:false,clippingPlanes:[cut],side:T.DoubleSide});m.forceSinglePass=true;const o=new T.Mesh(g,m);o.name='Wire';o.renderOrder=4;G.add(o)}
 // the lamps once more on their own, seen only by the wet floor
 const LV=[],LC=[];
 // lettering and lights: one sheet, each quad with its own strength; k.w is how fast it runs
 const V=[],Q=[],E=[],pane=(a,b,c,d,[u0,v0,u1,v1],k,run=0)=>{for(const[p,u,v]of[[a,u0,v1],[b,u1,v1],[c,u1,v0],[a,u0,v1],[c,u1,v0],[d,u0,v0]]){V.push(...p);Q.push(u,1-v);E.push(...k,run)}},w=(x,y,X,Y)=>[x/1024+.0008,y/512+.003,X/1024-.0008,Y/512-.003],W=w(560,400,900,500);
 const pads_=[w(0,256,512,320),w(512,256,1024,320),w(0,320,512,384),w(512,320,1024,384)];
 for(let i=0;i<8;i++){const a=(i+.5)*K8,S=Math.sin(a),q=Math.cos(a),k=PK(i),c=(s,y)=>[S*(R1-.645)+q*s,y,q*(R1-.645)-S*s];const[u0,v0,u1,v1]=k===RED?pads_[1]:k===BLU?pads_[2]:pads_[i%2?3:0],z=[.62,.62,.62,0];
  // written upward on the face that looks in
  const A_=c(.56,1.1),B_=c(-.56,1.1),C_=c(-.56,8.9),D_=c(.56,8.9);for(const[p,u,v]of[[A_,u0,v0],[B_,u0,v1],[C_,u1,v1],[A_,u0,v0],[C_,u1,v1],[D_,u1,v0]]){V.push(...p);Q.push(u,1-v);E.push(...z)}
  // the skirt of the platform, and the line of light under it
  const l=29*TN,o=29-A;pane(at(i,-l,-2.62,o),at(i,l,-2.62,o),at(i,l,-.12,o),at(i,-l,-.12,o),w(0,0,1024,128),[.42,.42,.42]);pane(at(i,-l,-2.86,o+.03),at(i,l,-2.86,o+.03),at(i,l,-2.66,o+.03),at(i,-l,-2.66,o+.03),W,[2.6,1.65,.62]);pane(at(i,-l,-.14,o+.03),at(i,l,-.14,o+.03),at(i,l,0,o+.03),at(i,-l,0,o+.03),W,[.16,.17,.19]);
  // lamps under the truss
  for(let s=-2;s<=2;s++){const x=s*3.4,h=.62;{const k=i===2?[1.4,2.2,5.2]:i===6?[5.2,1.4,1.]:[4.8,4.2,3.4],q=[at(i,x-h,24.8,2.6),at(i,x+h,24.8,2.6),at(i,x+h,24.8,3.7),at(i,x-h,24.8,3.7)];for(const j of[0,1,2,0,2,3]){LV.push(...q[j]);LC.push(...k)}}pane(at(i,x-h,24.8,2.6),at(i,x+h,24.8,2.6),at(i,x+h,24.8,3.7),at(i,x-h,24.8,3.7),W,i===2?[.7,1.1,2.6]:i===6?[2.6,.7,.5]:[2.4,2.1,1.7])}}
 // the light board in front of the crowd, running all the way round, and four screens above it
 const n=24,r=36.9;for(let i=0;i<n;i++){const p=(j,y)=>{const a=j/n*Math.PI*2;return[Math.sin(a)*r,y,Math.cos(a)*r]},u=(2-i%3)/3,t=[u,.2535,u+1/3,.4965];pane(p(i+1,-2.3),p(i,-2.3),p(i,.45),p(i+1,.45),t,[.80,.80,.80],.022);pane(p(i+1,.45),p(i,.45),p(i,.62),p(i+1,.62),W,[1.5,.95,.32]);pane(p(i+1,-3),p(i,-3),p(i,-2.3),p(i+1,-2.3),W,[.02,.021,.025])}
 for(let i=0;i<4;i++){const a=i*Math.PI/2+K8,S=Math.sin(a),q=Math.cos(a),c=(s,y,o=0)=>[S*(41+o)+q*s,y,q*(41+o)-S*s];pane(c(5.9,13.6),c(-5.9,13.6),c(-5.9,16.55,.8),c(5.9,16.55,.8),w(0,384,512,512),[.95,.95,.95]);for(const[y,o]of[[13.36,0],[16.6,.8]])pane(c(6.05,y,o),c(-6.05,y,o),c(-6.05,y+.2,o),c(6.05,y+.2,o),W,i%2?[.5,.8,2]:[2,.5,.4])}
 const s=pic('cage.webp',true);s.wrapS=T.RepeatWrapping;const lg=new T.BufferGeometry;lg.setAttribute('position',new T.Float32BufferAttribute(V,3));lg.setAttribute('uv',new T.Float32BufferAttribute(Q,2));lg.setAttribute('ek',new T.Float32BufferAttribute(E,4));
 const time={value:0},lm=new T.MeshBasicMaterial({name:'board',map:s,clippingPlanes:[cut],side:T.DoubleSide});lm.forceSinglePass=true;lm.onBeforeCompile=x=>{x.uniforms.tt=time;x.vertexShader='attribute vec4 ek;varying vec3 vK;uniform float tt;\n'+x.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv.x+=ek.w*tt;vK=ek.rgb;');x.fragmentShader='varying vec3 vK;\n'+x.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=vK;')};const board=new T.Mesh(lg,lm);board.name='Board';board.renderOrder=1;board.layers.enable(1);G.add(board);
 const gd=new T.Mesh(new T.PlaneGeometry(160,160).rotateX(-Math.PI/2),new T.MeshBasicMaterial({name:'stone',map:pic('stone.webp',true),color:new T.Color(.62,.62,.62)}));gd.name='Stone';gd.position.y=-3;gd.renderOrder=3;G.add(gd);
 const lg2=new T.BufferGeometry;lg2.setAttribute('position',new T.Float32BufferAttribute(LV,3));lg2.setAttribute('color',new T.Float32BufferAttribute(LC,3));const mirror=new T.Mesh(lg2,new T.MeshBasicMaterial({name:'cermin',vertexColors:true,fog:false,side:T.DoubleSide,clippingPlanes:[cut]}));mirror.name='Cermin';mirror.layers.set(3);G.add(mirror);
 G.traverse(o=>{if(o.isMesh)o.frustumCulled=false});return{group:G,tick(t){time.value=t%1000}}}
