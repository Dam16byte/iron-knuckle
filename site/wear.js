// PBR wear, shared by all four robots: one 512 tile of scratches, dents and patches, and for each robot a small volume that knows how near a hard edge is and how deep in a joint or gap it sits.
// Nothing in the models changes. q: -1 the old finish, 0 edges and rust only, 1 with the tile's slopes, 2 with a second, larger reading of the tile
import*as T from'three';
export const WU={q:{value:2},tile:{value:null}};
const pic=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);ok([x.getImageData(0,0,c.width,c.height).data,c.width,c.height])};i.onerror=()=>no(Error(u));i.src=u});
const META={"shwe":{"d":[84,188,42],"c":10,"r":5,"lo":[-0.4623,-1.02344,-0.22437],"hi":[0.4617,1.04456,0.23763]},"maha":{"d":[92,186,44],"c":10,"r":5,"lo":[-0.49705,-1.02306,-0.23157],"hi":[0.51495,1.02294,0.25243]},"belang":{"d":[96,188,40],"c":9,"r":5,"lo":[-0.52607,-1.02304,-0.21915],"hi":[0.52993,1.04496,0.22085]},"apolaki":{"d":[90,188,72],"c":13,"r":6,"lo":[-0.48901,-1.02342,-0.38652],"hi":[0.50099,1.04458,0.40548]},"yeak":{"d":[102,181,44],"c":9,"r":5,"lo":[-0.56672,-1.012,-0.2457],"hi":[0.56672,1.012,0.2457]}};
const LOOK={shwe:{bare:[.80,.66,.47],rust:[.17,.060,.024],k:[.62,.80,.98]},maha:{bare:[.60,.61,.64],rust:[.21,.062,.020],k:[.85,.90,1.09]},belang:{bare:[.58,.60,.63],rust:[.23,.070,.020],k:[.80,.92,.98]},apolaki:{bare:[.60,.62,.66],rust:[.20,.075,.028],k:[.55,.55,.92]},yeak:{bare:[.74,.68,.56],rust:[.13,.075,.030],k:[.08,.40,1.05]}};
export async function loadWear(ids){const[d,w,h]=await pic('pbr.webp'),n=w,o=new Uint8Array(n*n*4);for(let i=0;i<n*n;i++){o[i*4]=d[i*4];o[i*4+1]=d[(i+n*n)*4];o[i*4+2]=d[(i+2*n*n)*4];o[i*4+3]=255}
 const t=new T.DataTexture(o,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;WU.tile.value=t;
 await Promise.all(ids.map(async id=>{const m=META[id],[X,Y,Z]=m.d,[p,W]=await pic(`w_${id}.webp`),v=new Uint8Array(X*Y*Z*2);let k=0;for(let z=0;z<Z;z++)for(let y=0;y<Y;y++){const a=(((z/m.c|0)*Y+y)*W+(z%m.c)*X)*4,b=a+m.r*Y*W*4;for(let x=0;x<X;x++){v[k++]=p[a+x*4];v[k++]=p[b+x*4]}}
  const q=new T.Data3DTexture(v,X,Y,Z);q.format=T.RGFormat;q.minFilter=q.magFilter=T.LinearFilter;q.unpackAlignment=1;q.needsUpdate=true;const L=LOOK[id];m.u={wf:{value:q},wo:{value:new T.Vector3(...m.lo)},ws:{value:new T.Vector3(...m.hi.map((h,i)=>1/(h-m.lo[i])))},wb:{value:new T.Color(...L.bare)},wr:{value:new T.Color(...L.rust)},wk:{value:new T.Vector3(...L.k)}}}))}
export function wear(m,id){const p=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{p.call(m,s,r);Object.assign(s.uniforms,META[id].u,{wq:WU.q,wt:WU.tile});
 s.vertexShader='varying highp vec3 vB;\n'+s.vertexShader.replace('#include <skinning_vertex>','vB=(bindMatrix*vec4(transformed,1.)).xyz;\n#include <skinning_vertex>');
 s.fragmentShader=`varying highp vec3 vB;uniform int wq;uniform sampler2D wt;uniform highp sampler3D wf;uniform vec3 wo,ws,wb,wr;uniform vec3 wk;
`+s.fragmentShader.replace('#include <clearcoat_normal_fragment_begin>',`if(wq>=0){
 vec2 F=texture(wf,(vB-wo)*ws).rg;float mt=smoothstep(.12,.45,metalnessFactor);
 highp vec3 X=dFdx(vB),Y=dFdy(vB);vec3 n=abs(cross(X,Y));highp vec2 u,a,b;if(n.y>n.x&&n.y>n.z){u=vB.xz;a=X.xz;b=Y.xz;}else if(n.x>n.z){u=vB.zy;a=X.zy;b=Y.zy;}else{u=vB.xy;a=X.xy;b=Y.xy;}
 vec3 d=vec3(.5);vec2 g=vec2(0.);float pt=.5;
 if(wq>0){u*=2.3;a*=2.3;b*=2.3;d=textureGrad(wt,u,a,b).rgb;g=(d.rg-.498)*2.;pt=d.b;}
 if(wq>1){float c=textureGrad(wt,u.yx*.27+.37,a.yx*.27,b.yx*.27).b;pt=mix(d.b,c,.5);pt=clamp((pt-.5)*1.3+.5,0.,1.);}
 // bare metal along the hard edges, wider where the patches say so
 float ds=(1.-F.r)*.24,w=.010+.062*pt*pt,e=(1.-smoothstep(w*.55,w,ds))*mt*wk.x;
 // rust gathers deep in the joints and gaps
 float ru=smoothstep(.0,.34,F.g*1.15+pt*.66-wk.z)*mt*wk.y,dirt=F.g*(.55+.45*pt);
 float sc=smoothstep(.22,.60,length(g))*mt*(1.-ru);
 vec3 bc=diffuseColor.rgb;bc*=1.-.34*dirt*(1.-ru);bc=mix(bc,wb,max(e*.58,sc*.33)*(1.-ru));bc=mix(bc,wr*(.35+1.1*pt),ru*.84);diffuseColor.rgb=bc;
 roughnessFactor=clamp(roughnessFactor+(pt-.5)*.26*mt+dirt*.18,.08,1.);roughnessFactor=mix(roughnessFactor,.30,e*.6);roughnessFactor=mix(roughnessFactor,.94,ru);metalnessFactor=mix(metalnessFactor,1.,e*.7);metalnessFactor=mix(metalnessFactor,.12,ru);
 if(wq>0){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec2 dh=vec2(dot(g,a),dot(g,b))*(mt*.9+ru*.6)*.95;normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2));}
}
#include <clearcoat_normal_fragment_begin>`)};m.customProgramCacheKey=()=>k+'w'}
