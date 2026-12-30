// The picture's colour, folded into the one step that already turns light into screen colour: ACES, then cool shadows and warm highlights. No pass of its own, on any level.
// And in the materials: the hall steps back (darker, greyer, bluer the further it is), the robots carry a thin cold rim on the edge that turns away.
import*as T from'three';
export const GR={k:{value:1},d:{value:0},c:{value:new T.Color}};
{const C=T.ShaderChunk,s=C.tonemapping_pars_fragment,i=s.indexOf('vec3 ACESFilmicToneMapping'),j=s.indexOf('return saturate( color );',i),e=j+'return saturate( color );'.length;if(i<0||j<0)throw Error('tone');
C.tonemapping_pars_fragment=s.slice(0,i)+s.slice(i,j).replace('toneMappingExposure','abs( toneMappingExposure )')+`color=saturate(color);
 // a negative exposure asks for the plain ACES picture, for comparing
 if(toneMappingExposure>0.){float l=dot(color,vec3(.2126,.7152,.0722)),w=smoothstep(.02,.34,l);color*=mix(vec3(.90,.985,1.15),vec3(1.085,1.005,.83),w);color+=vec3(.0,.0006,.0024)*(1.-w);color=mix(vec3(dot(color,vec3(.2126,.7152,.0722))),color,1.07);}
 return saturate(color);`+s.slice(e)}
export function graded(m,back){const p=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{p.call(m,s,r);s.uniforms.gk=GR.k;s.uniforms.gd=GR.d;s.uniforms.gc=GR.c;const a='#include <opaque_fragment>';if(!s.fragmentShader.includes(a))return;
 if(back!=null){s.uniforms.gb={value:back};s.fragmentShader='uniform float gk,gb,gd;\n'+s.fragmentShader.replace(a,'{float d=gk*gb*(.62+.38*smoothstep(12.,46.,length(vViewPosition)));float l=dot(outgoingLight,vec3(.2126,.7152,.0722));outgoingLight=mix(outgoingLight,mix(vec3(l),outgoingLight,.55)*vec3(.60,.67,.76),d);outgoingLight*=1.-gd;}\n'+a)}
 else s.fragmentShader='uniform float gk,gd;uniform vec3 gc;\n'+s.fragmentShader.replace(a,'{vec3 v=normalize(vViewPosition);float f=1.-saturate(dot(normal,v));f*=f*f*f;outgoingLight*=1.+.14*gk;outgoingLight+=gk*f*(.35+.65*saturate(normal.y*.6+.5))*mix(vec3(.20,.33,.56),gc*1.5,gd);outgoingLight*=1.+.12*gd;}\n'+a)};
 m.customProgramCacheKey=()=>k+(back!=null?'gb':'gr')}
