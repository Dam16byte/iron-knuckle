// A wet mat. High: the robots and the lamps, and nothing else, are drawn a second time from under the floor at half the size, and the floor lays that picture into its water.
// Medium and Low: the same water over a still picture of the lamps, taken once while loading from the middle of the ring, so nothing extra is drawn.
import*as T from'three';
export const LAYER=3,STILL=4;
export function makeWet(R,S,tile){
 // k.x: how wet, k.y: whether the mirror picture is there
 const U={wT:tile,wR:{value:null},wM:{value:new T.Matrix4},wK:{value:new T.Vector2(1,0)},wE:{value:null},wP:{value:null}},c=new T.PerspectiveCamera,f=new T.Vector3,u=new T.Vector3,p=new T.Vector3,B=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),old=new T.Color;
 c.layers.set(LAYER);c.matrixAutoUpdate=c.matrixWorldAutoUpdate=false;let rt=null,dry=false;
 return{U,get rt(){return rt},get dry(){return dry},set dry(v){dry=v;U.wK.value.x=v?0:1;if(v)U.wK.value.y=0},
  add(...L){for(const o of L)o.traverse(x=>x.layers.enable(LAYER))},
  // where the pools lie and how the water wrinkles, worked out once into one picture of the whole floor
  pool(){const t=new T.WebGLRenderTarget(1024,1024,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,depthBuffer:false});t.texture.anisotropy=4;const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{wT:U.wT},vertexShader:'varying vec2 u;void main(){u=position.xy*30.;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D wT;void main(){vec3 a=textureLod(wT,u*.0125+.17,3.).rgb,b=textureLod(wT,u.yx*.034,2.5).rgb;vec2 r=(textureLod(wT,u*.13,1.6).rg-.498)*.8+(textureLod(wT,u.yx*.05,1.2).rg-.498)*.8;gl_FragColor=vec4(r/1.6+.5,smoothstep(.40,.62,a.b*.6+b.b*.4),1.);}`}),g=new T.BufferGeometry,q=new T.Mesh(g,m),s=new T.Scene;g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));q.frustumCulled=false;s.add(q);R.setRenderTarget(t);R.render(s,new T.Camera);R.setRenderTarget(null);m.dispose();g.dispose();U.wP.value=t.texture},
  // the lamps, once, all round. see(cam) puts the right lamps in front of each of the six looks
  still(cut,see,...L){for(const o of L)o.traverse(x=>x.layers.enable(STILL));const e=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter}),q=new T.CubeCamera(.5,160,e),bg=S.background,k=cut.constant,a=R.getClearAlpha();q.position.set(0,2,0);q.coordinateSystem=R.coordinateSystem;q.updateCoordinateSystem();q.updateMatrixWorld(true);R.getClearColor(old);S.background=null;cut.constant=1e5;R.setClearColor(0,1);const ks=U.wK.value.y;
   for(let i=0;i<6;i++){const m=q.children[i];m.layers.set(STILL);m.updateMatrixWorld(true);see(m);e.texture.generateMipmaps=i===5;R.setRenderTarget(e,i);R.clear();R.render(S,m)}R.setRenderTarget(null);R.setClearColor(old,a);S.background=bg;cut.constant=k;U.wK.value.y=ks;U.wE.value=e.texture},
  off(){U.wK.value.y=0},drop(){U.wK.value.y=0;U.wR.value=null;rt?.dispose();rt=null},
  // the eye put as far under the floor as it is above it. to: the picture the game itself is drawn into
  render(cam,to){if(dry)return;const w=Math.max(2,to.width>>1),h=Math.max(2,to.height>>1);if(!rt||rt.width!==w||rt.height!==h){rt?.dispose();rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,stencilBuffer:false});U.wR.value=rt.texture}
   cam.updateWorldMatrix(true,false);p.setFromMatrixPosition(cam.matrixWorld);f.set(0,0,-1).transformDirection(cam.matrixWorld);u.set(0,1,0).transformDirection(cam.matrixWorld);p.y=-p.y;f.y=-f.y;u.y=-u.y;
   // turned over in the water, left and right change places: the picture is drawn unturned and read back through its own matrix
   c.matrix.lookAt(p,f.add(p),u).setPosition(p);c.position.copy(p);c.matrixWorld.copy(c.matrix);c.matrixWorldInverse.copy(c.matrix).invert();c.projectionMatrix.copy(cam.projectionMatrix);c.projectionMatrix.elements[8]*=-1;c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
   U.wM.value.copy(B).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
   const bg=S.background,a=R.getClearAlpha(),g=R.autoClear;R.getClearColor(old);S.background=null;R.autoClear=true;R.setClearColor(0,0);R.setRenderTarget(rt);U.wK.value.y=0;R.render(S,c);R.setRenderTarget(null);R.setClearColor(old,a);R.autoClear=g;S.background=bg;U.wK.value.y=1},
  // the floor's own colour stays; the water goes over it. Pools are deep and still, the rest is only damp
  floor(s){Object.assign(s.uniforms,U);const F=(a,b)=>{if(!s.fragmentShader.includes(a))throw Error('wet '+a);s.fragmentShader=s.fragmentShader.replace(a,b)};
   s.fragmentShader='uniform sampler2D wP,wR;uniform samplerCube wE;uniform highp mat4 wM;uniform vec2 wK;float pud=0.;vec2 rip=vec2(0.);\n'+s.fragmentShader;
   F('#include <roughnessmap_fragment>',`{vec3 a=texture2D(wP,vF/60.+.5).rgb;pud=a.b;rip=(a.rg-.5)*1.6;diffuseColor.rgb*=1.-wK.x*(.40+.16*pud);}
#include <roughnessmap_fragment>`);
   F('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
roughnessFactor=mix(roughnessFactor,mix(.46,.12,pud),wK.x);normal=normalize(normal+mat3(viewMatrix)*vec3(rip.x,0.,rip.y)*wK.x*mix(.16,.03,pud));`);
   F('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
#if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
radiance=mix(radiance,vec3(dot(radiance,vec3(.2126,.7152,.0722)))*vec3(.40,.47,.58),wK.x);
#endif`);
   F('#include <opaque_fragment>',`if(wK.x>0.){vec3 P=vec3(vF.x,0.,vF.y),D=normalize(cameraPosition-P);float k=mix(.50,.95,pud)*(.40+.60*pow(1.-D.y,2.));vec4 r;
if(wK.y>0.){highp vec4 q=wM*vec4(P,1.);vec2 e=q.xy/q.w+rip*vec2(.035,.075)*(1.-.62*pud);float l=mix(2.2,.3,pud),st=mix(.024,.006,pud);r=textureLod(wR,e,l)*.5+(textureLod(wR,e+vec2(0.,st),l+.7)+textureLod(wR,e-vec2(0.,st),l+.7))*.25;}
// where the look, thrown back up, meets the ring of lamps
else{vec3 d=reflect(-D,normalize(vec3(rip.x*.045,1.,rip.y*.045)));d.y=max(d.y,.02);float a=max(dot(d.xz,d.xz),1e-4),b=dot(P.xz,d.xz),t=(sqrt(max(0.,b*b+a*(961.-dot(P.xz,P.xz))))-b)/a;r=vec4(textureLod(wE,P+d*t-vec3(0.,2.,0.),mix(2.8,1.1,pud)).rgb,0.);}
outgoingLight=outgoingLight*(1.-r.a*k*.8)+min(r.rgb,vec3(2.6))*k;}
#include <opaque_fragment>`)}}}
