import * as THREE from 'three';

const rnd = THREE.MathUtils.randFloat;
function dot(inner: string, outer: string) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!, r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, inner); r.addColorStop(1, outer); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
const NOISE = `float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<6;i++){v+=a*noise(p);p*=2.03;a*=.5;}return v;}`;
export { NOISE };

/* Black sky: a faint Milky Way with dust lanes, and stars mostly dim with a few bright ones */
export function sky() {
  const tints = ['#ffffff', '#c4d6ff', '#ffefd6', '#ffd4ac'].map((c) => new THREE.Color(c));
  const tilt = new THREE.Vector3(1, 0, 0);
  const star = dot('#fff', 'rgba(255,255,255,0)');
  const make = (n: number, size: number, band: boolean, low: number, high: number) => {
    const p: number[] = [], col: number[] = [];
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3().randomDirection();
      if (band) { v.y *= 0.22 * Math.random(); v.normalize().applyAxisAngle(tilt, 1.05); }
      v.multiplyScalar(2600); p.push(v.x, v.y, v.z);
      const t = tints[Math.floor(Math.random() * 4)].clone().multiplyScalar(low + (high - low) * Math.random() ** 3); col.push(t.r, t.g, t.b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return new THREE.Points(g, new THREE.PointsMaterial({ map: star, size: size * Math.min(devicePixelRatio, 2), sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  };
  const milky = new THREE.Mesh(new THREE.SphereGeometry(2800, 64, 64), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `${NOISE} varying vec3 d;
void main(){
  vec3 q=normalize(d); float c=cos(-1.05), s=sin(-1.05);
  q=vec3(q.x, c*q.y-s*q.z, s*q.y+c*q.z);
  float band=exp(-pow(q.y/.17,2.));
  float cloud=pow(fbm(q*5.+fbm(q*11.)),2.2);
  float dust=smoothstep(.42,.72,fbm(q*9.+4.))*exp(-pow(q.y/.07,2.));
  float core=exp(-pow(distance(q,vec3(1.,0.,0.))/.7,2.));
  vec3 col=mix(vec3(.55,.6,.72), vec3(.85,.68,.48), core)*band*cloud*(.3+.55*core)*(1.-.85*dust);
  col+=mix(vec3(.05,.018,.04),vec3(.012,.035,.045),fbm(q*2.+9.))*pow(smoothstep(.48,.8,fbm(q*2.6+2.)),2.)*.9;
  gl_FragColor=vec4(vec3(.0035,.004,.007)+col+(h(q*900.)-.5)/255.,1.);
}`,
  }));
  milky.renderOrder = -1;
  return new THREE.Group().add(milky, make(9000, 1.1, false, 0.18, 0.8), make(16000, 0.9, true, 0.12, 0.6), make(350, 2.4, false, 0.4, 1), make(30, 4.5, false, 0.7, 1));
}
/* Stars fixed in world space at many depths, so they shift against each other as the camera moves */
export function deepStars() {
  const pos: number[] = [], col: number[] = [], info: number[] = [];
  const tints = ['#ffffff', '#a9c6ff', '#fff0d2', '#ffc795'].map((c) => new THREE.Color(c));
  const add = (n: number, near: number, far: number, size: number, glint: number) => {
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(near * (far / near) ** Math.random());
      pos.push(v.x, v.y, v.z);
      const c = tints[Math.floor(Math.random() * 4)]; col.push(c.r, c.g, c.b);
      info.push(size * rnd(0.5, 1.5), rnd(0, 6.283), glint);
    }
  };
  add(3200, 14, 120, 2.1, 0);
  add(4500, 120, 1500, 2.5, 0);
  add(90, 25, 700, 9, 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('info', new THREE.Float32BufferAttribute(info, 3));
  const uniforms = { time: { value: 0 }, ratio: { value: Math.min(devicePixelRatio, 2) } };
  const points = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 color; attribute vec3 info; uniform float time, ratio; varying vec3 c; varying float a, g;
void main(){
  vec4 mv=modelViewMatrix*vec4(position,1.); float d=-mv.z;
  float near=clamp(pow(60./max(d,1.),.45),.6,2.2);
  gl_PointSize=info.x*near*ratio*(info.z>.5?1.8:1.);
  a=smoothstep(3.,12.,d)*(.8+.2*sin(time*1.7+info.y))*clamp(near,.55,1.); g=info.z; c=color;
  gl_Position=projectionMatrix*mv;
}`,
    fragmentShader: `varying vec3 c; varying float a, g;
void main(){
  vec2 p=gl_PointCoord*2.-1.; float r=length(p);
  float i=smoothstep(.55,0.,r)+.25*smoothstep(1.,0.,r);
  if(g>.5){ i=smoothstep(.22,0.,r)+.3*pow(max(1.-r,0.),3.)+.6*max(1.-r,0.)*(exp(-abs(p.x)*28.)+exp(-abs(p.y)*28.)); }
  gl_FragColor=vec4(c, i*a);
}`,
  }));
  points.frustumCulled = false;
  return { points, update: (now: number) => { uniforms.time.value = now * 0.001; } };
}
export function sunGlow() {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot('rgba(255,214,140,0.9)', 'rgba(255,110,10,0)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  s.scale.setScalar(32);
  return s;
}
/* Rock-shaped asteroids between Mars and Jupiter, each tumbling on its own axis */
export function belt() {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#8d8175', roughness: 1, flatShading: true, transparent: true });
  const dummy = new THREE.Object3D();
  const sets = [0, 1, 2, 3].map((k) => {
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const a = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i);
      const bump = 1 + 0.3 * Math.sin(v.x * 3.1 + k) * Math.sin(v.y * 4.3 + k * 2) + 0.18 * Math.sin(v.z * 7.7 + v.x * 5 + k);
      v.multiplyScalar(bump); a.setXYZ(i, v.x * 1.3, v.y * 0.8, v.z);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.InstancedMesh(geo, mat, 450);
    const rocks = Array.from({ length: 450 }, () => ({ r: 65 + (rnd(-1, 1) + rnd(-1, 1)) * 2.5, a: rnd(0, 6.283), y: THREE.MathUtils.randFloatSpread(1) ** 3 * 2.4, s: Math.random() ** 5 * 0.2 + 0.025, t: rnd(0, 6), w: rnd(0.2, 1) }));
    group.add(mesh);
    return { mesh, rocks };
  });
  let spin = 0;
  return {
    group,
    update(opacity: number, moved: number) {
      mat.opacity = opacity;
      spin += 0.004 + Math.min(moved * 0.01, 0.06);
      sets.forEach(({ mesh, rocks }) => {
        rocks.forEach((o, i) => {
          const a = o.a + spin * 0.02 * o.w;
          dummy.position.set(Math.cos(a) * o.r, o.y + Math.sin(spin + o.t) * 0.08, -Math.sin(a) * o.r);
          dummy.rotation.set(o.t + spin * o.w, o.t * 2 + spin * o.w * 0.7, o.t);
          dummy.scale.setScalar(o.s); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
      });
    },
  };
}
