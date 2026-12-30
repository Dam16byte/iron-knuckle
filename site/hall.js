// The hall: crowd, posts, chains and lamps. Four kinds of thing, one draw call each, however many there are.
// Every one stands outside the ring; only the parts of the hall a camera can see are handed to the phone, and whatever would come between the camera and the fighters is cut away.
import*as T from'three';
let sd=9;const rd=()=>(sd=sd*16807%2147483647)/2147483647,rr=(a,b)=>a+rd()*(b-a),pick=a=>a[rd()*a.length|0];
const NS=24,TAU=Math.PI*2;
// small solids, flat faced, each corner knowing what it is made of
function solid(){const P=[],N=[],K=[],tri=(a,b,c,k)=>{const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;for(const p of[a,b,c]){P.push(...p);N.push(n[0]/l,n[1]/l,n[2]/l);K.push(k)}},o={tri,
 // a box between two rectangles, lower and upper; open ends are left out where nobody can see them
 box(l,u,k,top=1,bot=0){const c=([x,y,z,w,d])=>[[x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d]],a=c(l),b=c(u);for(let i=0;i<4;i++){const j=(i+1)%4;tri(a[i],b[j],a[j],k);tri(a[i],b[i],b[j],k)}if(top){tri(b[0],b[2],b[1],k);tri(b[0],b[3],b[2],k)}if(bot){tri(a[0],a[1],a[2],k);tri(a[0],a[2],a[3],k)}return o},
 tube(n,R,k,cap=1){for(let s=0;s<R.length-1;s++)for(let i=0;i<n;i++){const p=(q,j)=>[Math.sin(j/n*TAU)*q[0],q[1],Math.cos(j/n*TAU)*q[0]],A=p(R[s],i),B=p(R[s],i+1),C=p(R[s+1],i+1),D=p(R[s+1],i),kk=Array.isArray(k)?k[s]:k;if(R[s][0])tri(A,B,C,kk);if(R[s+1][0])tri(A,C,D,kk)}return o},
 done(){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('kd',new T.Float32BufferAttribute(K,1));return g}};return o}
// 0 takes the instance's own colour; 1 skin; 2 dark; 3 bright metal; 4 burning; 5 and 6 arms (cloth, hand)
const person=()=>{const s=solid();s.box([0,1.9,.1,.80,.46],[0,3.95,.02,1.12,.55],0,0).box([0,3.95,.02,1.12,.55],[0,4.62,0,.40,.32],0,1).box([0,1.4,1.1,.85,1.05],[0,2.2,1.0,.85,1.0],2,1);s.box([0,4.4,0,.3,.3],[0,4.9,.05,.28,.28],1,0);
 s.tube(6,[[.32,4.8],[.62,5.35],[.58,5.95]],1);s.tube(6,[[.66,5.75],[.50,6.32],[0,6.45]],2);for(const x of[-1,1]){s.box([x*1.3,2.7,.75,.24,.24],[x*1.3,4.35,.05,.3,.3],5,1).box([x*1.05,2.6,1.5,.2,.24],[x*1.28,2.95,.75,.22,.24],6,1)}return s.done()};
const post=()=>solid().tube(8,[[1.7,0],[1.7,.025],[.8,.04],[.8,.90],[1.12,.905],[1.12,.955],[.75,.975],[0,1]],[3,3,0,3,3,3,3]).done();
const link=()=>{const g=new T.TorusGeometry(.34,.085,4,8);g.scale(.72,1.25,1);const n=g.toNonIndexed();n.computeVertexNormals();n.deleteAttribute('uv');n.setAttribute('kd',new T.Float32BufferAttribute(new Float32Array(n.attributes.position.count).fill(0),1));return n};
const lamp=()=>{const s=solid();s.box([0,-1.25,-.75,1.7,.62],[0,1.25,-.75,1.7,.62],0,1,1);for(const x of[-.85,.85])for(const y of[-.55,.55]){const c=[x,y,.02],m=8;for(let i=0;i<m;i++){const p=(j,r)=>[x+Math.sin(j/m*TAU)*r,y+Math.cos(j/m*TAU)*r,-.1];s.tri(c,p(i+1,.5),p(i,.5),4);s.tri(p(i,.5),p(i+1,.5),p(i+1,.62),3);s.tri(p(i,.5),p(i+1,.62),p(i,.62),3)}}return s.done()};
const KIND={crowd:`float h=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.23)))*43758.5),kk=kd;vec3 own=instanceColor;vec3 sk=mix(vec3(.055,.030,.018),vec3(.34,.185,.115),h*h);vColor=vec3(kk<.5||kk>4.5&&kk<5.5?own:kk<1.5||kk>5.5?sk:vec3(.012,.012,.016)*(1.+h));vEm=0.;`,
 other:`float kk=kd;vColor=kk<.5?instanceColor:kk<3.5?vec3(.16,.165,.18):vec3(1.);vEm=kk>3.5?1.:0.;`};
export function makeHall(ring,cut,graded,calm){
 const U={t:{value:0},heat:{value:0}},all=[];
 const mat=(crowd)=>{const m=new T.MeshLambertMaterial({clippingPlanes:[cut],side:T.FrontSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute float kd;varying vec3 vCol;varying float vEm;uniform float t,heat;\n'+s.vertexShader.replace('#include <color_vertex>','{vec3 vColor;'+(crowd?KIND.crowd:KIND.other)+'vCol=vColor;}').replace('#include <begin_vertex>','#include <begin_vertex>\n'+(crowd?`{float h=fract(sin(dot(instanceMatrix[3].xz,vec2(39.3,11.1)))*24634.6),w=t*(5.+3.*h)+h*40.,on=smoothstep(.25,.75,heat+.55*h-.15);transformed.y+=abs(sin(w))*(.06+.55*on);transformed.x+=sin(w*.5)*.10*(position.y-1.4)*.3;
 // the keen ones throw their arms up
 if(kd>4.5){float up=on*step(.45,h);vec3 q=transformed;q.y=mix(q.y,4.2+(4.35-q.y)*1.25+.4*sin(w),up);q.z=mix(q.z,.35,up);transformed=q;}
 vEm=step(.9985,fract(sin(floor(t*7.)+h*917.3)*4375.5))*step(1.,kd)*step(kd,1.5)*3.;}`:''));
  s.fragmentShader='varying vec3 vCol;varying float vEm;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vCol;').replace('#include <emissivemap_fragment>',crowd?'totalEmissiveRadiance+=vec3(.75,.85,1.)*vEm;':'totalEmissiveRadiance+=vCol*vEm*vec3(5.2,4.7,3.9);')};m.customProgramCacheKey=()=>'hall'+crowd;graded(m,crowd?.95:.75);return m};
 const M4=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,V=new T.Vector3,S_=new T.Vector3,C=new T.Color;
 const kind=(name,geo,crowd)=>{const k={name,geo,list:[],m:null,mat:mat(crowd)};all.push(k);return k},put=(k,x,y,z,rx,ry,rz,sx,sy,sz,c,u=rd())=>{k.list.push({a:(Math.atan2(x,z)/TAU+1)%1,u,m:M4.compose(V.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),S_.set(sx,sy,sz)).toArray(),c})};
 // ---- people, row by row up the steps
 const crowd=kind('crowd',person(),true),ROW=[[43.2,-2.4],[47.1,-.3],[50.6,1.7],[53.9,3.8],[57.6,5.8],[61.1,7.8],[64.8,9.9],[68.4,12],[72,14],[75.6,16],[79.2,18.05]];
 const CL=[[.30,.035,.03],[.035,.07,.26],[.28,.15,.03],[.05,.05,.055],[.32,.31,.29],[.04,.16,.09],[.16,.045,.17],[.10,.10,.12],[.26,.08,.03]];
 ROW.forEach(([r,y],i)=>{const n=Math.floor(TAU*r/3.05);for(let j=0;j<n;j++){const a=(j+rr(-.16,.16))/n*TAU+i*.4,s=rr(.86,1.12),c=pick(CL),f=rr(.40,1.0),gy=(c[0]+c[1]+c[2])/3;put(crowd,Math.sin(a)*(r+rr(-.25,.25)),y,Math.cos(a)*(r+rr(-.25,.25)),0,a+Math.PI+rr(-.35,.35),0,s*rr(.92,1.1),s*rr(.93,1.06),s,c.map(x=>(x*.72+gy*.28)*f),rd()+i*.035)}});
 // ---- posts: a low row that carries the chain, tall ones that carry the lamps
 const posts=kind('post',post(),false),links=kind('link',link(),false),lamps=kind('lamp',lamp(),false),R1=37.2,N1=40,top=[];
 for(let i=0;i<N1;i++){const a=i/N1*TAU,h=rr(3.7,4.3);top.push([Math.sin(a)*R1,-3+h*.9,Math.cos(a)*R1]);put(posts,Math.sin(a)*R1,-3,Math.cos(a)*R1,0,rr(0,3),0,.42,h,.42,i%2?[.32,.022,.018]:[.05,.052,.058],i%2?.9*rd():rd()*.4)}
 const N2=16;for(let i=0;i<N2;i++){const a=(i+.5)/N2*TAU,r=rr(39,39.9),h=rr(21,27),x=Math.sin(a)*r,z=Math.cos(a)*r,w=rr(.62,.8);put(posts,x,-3,z,0,rr(0,3),0,w,h,w,pick([[.045,.05,.06],[.09,.085,.08],[.20,.016,.014]]),i%2?.2:.6);
  // two lamps to a post, leaning in, and a chain hung from the one above
  for(const q of[0,1]){const y=-3+h*(q?.97:.80),t=rr(-.16,.16),c=pick([[1,.90,.74],[.80,.90,1],[1,.80,.58]]);lamps.list.length;put(lamps,Math.sin(a)*(r-1.3),y,Math.cos(a)*(r-1.3),rr(.34,.52),a+Math.PI+t,rr(-.06,.06),rr(.72,.95),rr(.72,.92),.8,[.035,.037,.042],i%2?(q?.25:.75):(q?.1:.6))}
  const n=6+(rd()*6|0),lx=x-Math.sin(a)*.2+Math.cos(a)*1.15,lz=z-Math.cos(a)*.2-Math.sin(a)*1.15,s=rr(1.1,1.4);for(let j=0;j<n;j++)put(links,lx,-3+h*.93-j*.70*s,lz,0,a+(j%2)*Math.PI/2+rr(-.12,.12),rr(-.05,.05),s,s,s,pick([[.13,.135,.15],[.09,.075,.06],[.17,.16,.14]]),i%2?.2:.7)}
 // the chain between low posts sags, each link turned a quarter from the last
 for(let i=0;i<N1;i++){const A=top[i],B=top[(i+1)%N1],n=9,s=1.02,dx=B[0]-A[0],dz=B[2]-A[2],yaw=Math.atan2(dx,dz),sag=rr(.75,1.25),u=rd()*.8;for(let j=0;j<n;j++){const f=(j+.5)/n,sl=(2*f-1)*4*sag,L=Math.hypot(dx,dz);put(links,A[0]+dx*f,(A[1]+(B[1]-A[1])*f)-4*sag*f*(1-f),A[2]+dz*f,Math.PI/2-Math.atan2(sl+B[1]-A[1],L),yaw,0,s,s*rr(.95,1.05),s,pick([[.15,.155,.17],[.10,.08,.062],[.19,.18,.16]]),u);const e=links.list.at(-1);if(j%2){M4.fromArray(e.m);M4.multiply(new T.Matrix4().makeRotationY(Math.PI/2));e.m=M4.toArray()}}}
 for(const k of all){k.n=k.list.length;k.geo.setAttribute('kd',k.geo.attributes.kd);k.m=new T.InstancedMesh(k.geo,k.mat,k.n);k.m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(k.n*3),3);k.m.instanceMatrix.setUsage(T.DynamicDrawUsage);k.m.frustumCulled=false;k.m.matrixAutoUpdate=false;k.m.name='hall_'+k.name;k.m.count=0;ring.add(k.m)}
 lamps.m.layers.enable(1);
 // ---- how many: a share of each, thinned evenly. Sorted by where they stand, so a view is a few straight copies
 let mask=-1;function amount(p){for(const k of all){const L=k.list.filter(o=>o.u<=(p[k.name]??1)).sort((a,b)=>a.a-b.a);k.M=new Float32Array(L.length*16);k.C=new Float32Array(L.length*3);k.at=new Int32Array(NS+1);let s=0;L.forEach((o,i)=>{k.M.set(o.m,i*16);k.C.set(o.c,i*3);while(s<=o.a*NS)k.at[s++]=i});while(s<=NS)k.at[s++]=L.length;k.at[0]=0;k.tot=L.length}mask=-1}
 const v=new T.Vector3,P=[[36,0],[50,4],[80,14]];
 function see(cs){if(!ring.visible)return;let b=0;for(const c of cs){c.updateMatrixWorld();const px=c.projectionMatrix.elements[0];for(let i=0;i<NS;i++){if(b>>i&1)continue;const a=(i+.5)/NS*TAU;for(const[r,y]of P){v.set(Math.sin(a)*r,y,Math.cos(a)*r).applyMatrix4(c.matrixWorldInverse);const w=r*TAU/NS*.62+3;if(v.z<w&&Math.abs(v.x)-w<Math.max(0,-v.z+w)/px){b|=1<<i;break}}}}
  if(b===mask)return;mask=b;for(const k of all){let n=0;const I=k.m.instanceMatrix,J=k.m.instanceColor;for(let i=0;i<NS;i++)if(b>>i&1){const s=k.at[i],e=k.at[i+1];if(e>s){I.array.set(k.M.subarray(s*16,e*16),n*16);J.array.set(k.C.subarray(s*3,e*3),n*3);n+=e-s}}k.m.count=n;k.m.visible=n>0;I.clearUpdateRanges();J.clearUpdateRanges();I.addUpdateRange(0,n*16);J.addUpdateRange(0,n*3);I.needsUpdate=J.needsUpdate=true}}
 return{amount,see,all,tick(t,h){U.t.value=calm?0:t%600;U.heat.value+=((calm?0:h)-U.heat.value)*.06},show(on){for(const k of all)k.m.visible=on&&k.m.count>0;this.off=!on}}}
