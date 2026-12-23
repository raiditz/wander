import * as THREE from 'three';
import { NOISE } from './space';

const vert = `varying vec2 vUv; varying vec3 N; varying vec3 P; varying vec3 O;
void main(){ vUv=uv; O=normalize(position); N=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;

/* bump: relief on rocky worlds. flow: turbulent bands on gas giants. haze: atmosphere colour and strength */
export const LOOK: Record<string, { bump: number; flow: number; haze: [string, number] }> = {
  Mercury: { bump: 2.4, flow: 0, haze: ['#000000', 0] },
  Venus: { bump: 0, flow: 0.012, haze: ['#ffe2b0', 0.7] },
  Mars: { bump: 1.8, flow: 0, haze: ['#e8946a', 0.45] },
  Jupiter: { bump: 0, flow: 0.006, haze: ['#d9c3a5', 0.3] },
  Saturn: { bump: 0, flow: 0.004, haze: ['#ecd9ac', 0.3] },
  Uranus: { bump: 0, flow: 0.003, haze: ['#b8f1f4', 0.55] },
  Neptune: { bump: 0, flow: 0.006, haze: ['#6f9dff', 0.6] },
  Moon: { bump: 2.6, flow: 0, haze: ['#000000', 0] },
};

export function planetMaterial(map: THREE.Texture, look: keyof typeof LOOK, sunPos: THREE.Vector3) {
  const l = LOOK[look];
  return new THREE.ShaderMaterial({
    transparent: true, vertexShader: vert,
    uniforms: {
      map: { value: map }, sunPos: { value: sunPos }, fade: { value: 0 }, bump: { value: l.bump }, flow: { value: l.flow },
      haze: { value: new THREE.Color(l.haze[0]) }, hazeAmt: { value: l.haze[1] },
      rc: { value: new THREE.Vector3() }, rn: { value: new THREE.Vector3(0, 1, 0) }, rin: { value: 0 }, rout: { value: 0 },
    },
    fragmentShader: `${NOISE}
uniform sampler2D map; uniform vec3 sunPos, haze, rc, rn; uniform float fade, bump, flow, hazeAmt, rin, rout;
varying vec2 vUv; varying vec3 N; varying vec3 P; varying vec3 O;
float lum(vec2 u){ return dot(texture2D(map,u).rgb, vec3(.33)); }
void main(){
  vec3 n=normalize(N), V=normalize(cameraPosition-P), L=normalize(sunPos-P);
  vec2 uv=vUv;
  if(flow>0.) uv+=vec2(fbm(O*vec3(6.,18.,6.))-.5, (fbm(O*vec3(9.,30.,9.)+7.)-.5)*.4)*flow*3.;
  vec3 col=texture2D(map,uv).rgb;
  col*=.82+.36*fbm(O*(flow>0.?vec3(20.,60.,20.):vec3(45.)));
  vec3 b=n;
  if(bump>0.){
    vec3 T=normalize(cross(vec3(0.,1.,.0001),n)), Bt=cross(n,T);
    float c=lum(vUv);
    b=normalize(n-bump*((lum(vUv+vec2(.0012,0.))-c)*T+(lum(vUv+vec2(0.,.0024))-c)*Bt));
  }
  float geo=dot(n,L);
  float lit=max(dot(b,L),0.)*smoothstep(-.08,.12,geo);
  if(rout>0.){
    float t=dot(rc-P,rn)/dot(L,rn);
    if(t>0.){ float r=length(P+L*t-rc); lit*=1.-.65*smoothstep(rin,rin*1.05,r)*(1.-smoothstep(rout*.95,rout,r)); }
  }
  float nv=max(dot(n,V),0.);
  col*=(.012+1.15*lit)*mix(1., .55+.45*sqrt(nv), step(.0001,flow));
  col=mix(col, haze, pow(1.-nv,2.5)*hazeAmt*smoothstep(-.2,.5,geo));
  gl_FragColor=vec4(col,fade);
}`,
  });
}

/* Ring mapped by radius, with the planet's shadow falling across it */
export function saturnRing(map: THREE.Texture, inner: number, outer: number, sunPos: THREE.Vector3) {
  const geo = new THREE.RingGeometry(inner, outer, 256, 1);
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) - inner) / (outer - inner), 0.5);
  return new THREE.Mesh(geo, new THREE.ShaderMaterial({
    transparent: true, side: THREE.DoubleSide, depthWrite: false, vertexShader: vert,
    uniforms: { map: { value: map }, sunPos: { value: sunPos }, fade: { value: 0 }, pc: { value: new THREE.Vector3() }, pr: { value: 1 } },
    fragmentShader: `${NOISE}
uniform sampler2D map; uniform vec3 sunPos, pc; uniform float fade, pr; varying vec2 vUv; varying vec3 P;
void main(){
  vec3 c=texture2D(map,vUv).rgb;
  float grain=.7+.6*noise(vec3(vUv.x*420.,0.,0.));
  float alpha=clamp(dot(c,vec3(.45))*1.5*grain,0.,.92)*smoothstep(0.,.03,vUv.x)*smoothstep(1.,.96,vUv.x);
  alpha*=1.-.85*(smoothstep(.62,.64,vUv.x)-smoothstep(.67,.69,vUv.x));
  vec3 L=normalize(sunPos-P), o=pc-P; float t=dot(o,L);
  float shadow = t>0. ? smoothstep(pr*.97, pr*1.03, length(o-L*t)) : 1.;
  gl_FragColor=vec4(c*grain*(.04+.78*shadow), alpha*fade);
}`,
  }));
}

export function sunMaterial(map: THREE.Texture) {
  return new THREE.ShaderMaterial({
    transparent: true, vertexShader: vert,
    uniforms: { map: { value: map }, fade: { value: 0 }, time: { value: 0 } },
    fragmentShader: `${NOISE}
uniform sampler2D map; uniform float fade, time; varying vec2 vUv; varying vec3 N; varying vec3 P; varying vec3 O;
void main(){
  float nv=max(dot(normalize(N),normalize(cameraPosition-P)),0.);
  float cells=fbm(O*34.+time*.25), spots=smoothstep(.63,.74,fbm(O*4.+time*.01));
  vec3 col=mix(vec3(.95,.34,.03), vec3(1.,.9,.55), smoothstep(.3,.72,cells));
  col=mix(col, col*texture2D(map,vUv).rgb*1.8, .35);
  col*=(.45+.65*pow(nv,.5))*(1.-.6*spots);
  gl_FragColor=vec4(col,fade);
}`,
  });
}
