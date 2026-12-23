import * as THREE from 'three';
import { geoEquirectangular, geoPath } from 'd3-geo';

const vert = `varying vec2 vUv; varying vec3 N; varying vec3 P;
void main(){ vUv=uv; N=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;

export function realEarth(renderer: THREE.WebGLRenderer) {
  const loader = new THREE.TextureLoader();
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const tex = (f: string) => { const t = loader.load(`/textures/${f}.jpg`); t.anisotropy = aniso; t.wrapS = THREE.RepeatWrapping; return t; };

  const canvas = document.createElement('canvas');
  canvas.width = 2048; canvas.height = 1024;
  const g = canvas.getContext('2d')!;
  const highlight = new THREE.CanvasTexture(canvas);
  highlight.anisotropy = aniso;
  const path = geoPath(geoEquirectangular().scale(2048 / (2 * Math.PI)).translate([1024, 512]), g);

  const aux = tex('earth-aux'), sun = new THREE.Vector3(1, 0, 0);
  const u = { day: { value: tex('earth-day') }, night: { value: tex('earth-night') }, aux: { value: aux }, hl: { value: highlight }, hlAmt: { value: 0 }, sun: { value: sun }, shift: { value: 0 }, cloudAmt: { value: 0.8 } };

  const surface = new THREE.Mesh(new THREE.SphereGeometry(1, 192, 192), new THREE.ShaderMaterial({ uniforms: u, vertexShader: vert, fragmentShader: `
uniform sampler2D day, night, aux, hl; uniform vec3 sun; uniform float shift, cloudAmt, hlAmt;
varying vec2 vUv; varying vec3 N; varying vec3 P;
void main(){
  vec3 n=normalize(N), V=normalize(cameraPosition-P), L=normalize(sun);
  vec3 a=texture2D(aux,vUv).rgb; float water=smoothstep(.35,.65,a.r);
  vec3 T=normalize(cross(vec3(0.,1.,.0001),n)), B=cross(n,T);
  float hE=texture2D(aux,vUv+vec2(1./2048.,0.)).b, hN=texture2D(aux,vUv+vec2(0.,1./1024.)).b;
  vec3 bumped=normalize(n-9.*((hE-a.b)*T+(hN-a.b)*B)*(1.-water));
  float geo=dot(n,L), lit=max(dot(bumped,L),0.), dayMix=smoothstep(-.12,.2,geo);
  vec3 base=texture2D(day,vUv).rgb;
  base=mix(base, base*vec3(.72,.82,.98), water);
  float shade=1.-.45*cloudAmt*smoothstep(.1,.9,texture2D(aux,vUv-vec2(shift-.0025,.0015)).g);
  vec3 dayCol=base*(.06+1.18*lit)*shade;
  float nh=max(dot(n,normalize(L+V)),0.);
  dayCol+=(vec3(1.,.86,.62)*pow(nh,260.)*.4+vec3(.35,.5,.7)*pow(nh,18.)*.1)*water*shade*dayMix;
  vec3 city=texture2D(night,vUv).rgb;
  vec3 col=mix(city*city*vec3(2.1,1.6,1.05)+base*.012, dayCol, dayMix);
  col+=vec3(.9,.36,.12)*exp(-pow(geo/.11,2.))*.07;
  float rim=pow(1.-max(dot(n,V),0.),2.6);
  col=mix(col, vec3(.32,.58,1.), rim*.75*smoothstep(-.15,.45,geo));
  vec4 h=texture2D(hl,vUv);
  col=mix(col, h.rgb, h.a*hlAmt);
  gl_FragColor=vec4(col,1.);
}` }));

  const clouds = new THREE.Mesh(new THREE.SphereGeometry(1.006, 160, 160), new THREE.ShaderMaterial({ uniforms: u, vertexShader: vert, transparent: true, depthWrite: false, fragmentShader: `
uniform sampler2D aux; uniform vec3 sun; uniform float cloudAmt; varying vec2 vUv; varying vec3 N; varying vec3 P;
void main(){
  float c=smoothstep(.08,.85,texture2D(aux,vUv).g);
  float geo=dot(normalize(N),normalize(sun));
  vec3 col=mix(vec3(.015,.02,.035), vec3(1.)*(.25+.85*max(geo,0.)), smoothstep(-.14,.28,geo));
  col=mix(col, col*vec3(1.,.66,.45), exp(-pow(geo/.14,2.)));
  gl_FragColor=vec4(col, c*cloudAmt);
}` }));

  const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(1.06, 128, 128), new THREE.ShaderMaterial({ uniforms: u, vertexShader: vert, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fragmentShader: `
uniform vec3 sun; varying vec3 N; varying vec3 P;
void main(){
  vec3 n=normalize(N), V=normalize(cameraPosition-P);
  float glow=pow(clamp(-dot(n,V)/.34,0.,1.),2.4);
  float s=dot(n,normalize(sun));
  vec3 col=mix(vec3(1.,.42,.16), vec3(.28,.56,1.), smoothstep(-.05,.3,s));
  gl_FragColor=vec4(col, glow*smoothstep(-.25,.35,s)*.9);
}` }));

  let current: any = null;
  return {
    surface, clouds, atmosphere, sun,
    hover(f: any) {
      if (f === current) return;
      current = f;
      u.hlAmt.value = 0;
      g.clearRect(0, 0, 2048, 1024);
      if (f) {
        g.beginPath(); path(f);
        g.fillStyle = 'rgba(125,200,255,0.26)'; g.fill();
        g.shadowColor = '#8fd4ff'; g.shadowBlur = 14; g.strokeStyle = '#e6f6ff'; g.lineWidth = 2; g.stroke(); g.shadowBlur = 0;
      }
      highlight.needsUpdate = true;
    },
    update(cloudOpacity: number) {
      clouds.rotation.y += 0.00008;
      u.shift.value = clouds.rotation.y / (2 * Math.PI);
      u.cloudAmt.value = cloudOpacity;
      u.hlAmt.value += ((current ? 1 : 0) - u.hlAmt.value) * 0.15;
    },
  };
}
