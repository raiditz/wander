import * as THREE from 'three';

/**
 * A photographic Earth built from NASA Blue Marble imagery.
 *
 *  - day map ........ NASA Blue Marble (with bathymetry), 4096 x 2048
 *  - night map ...... city lights, blended in past the terminator
 *  - aux map ........ R = ocean mask, G = cloud density, B = elevation (for relief shading)
 *  - overlays ....... country borders + hover/selection highlight painted from vector data
 *
 * The same rig is used by the interactive globe and by the home-page hero.
 */

export const EARTH_RADIUS = 1;

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  void main() {
    vUv = uv;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vPosW = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const earthFragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uDay;
  uniform sampler2D uNight;
  uniform sampler2D uAux;
  uniform sampler2D uBorders;
  uniform sampler2D uHighlight;
  uniform vec3 uSun;
  uniform float uBorderStrength;
  uniform float uReady;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;

  void main() {
    vec3 N = normalize(vNormalW);
    vec3 V = normalize(cameraPosition - vPosW);
    vec3 L = normalize(uSun);

    vec4 aux = texture2D(uAux, vUv);
    float water = aux.r;

    // Relief: tilt the normal by the elevation gradient (east / north tangents)
    vec2 tx = vec2(1.0 / 2048.0, 1.0 / 1024.0);
    float hE = texture2D(uAux, vUv + vec2(tx.x, 0.0)).b;
    float hN = texture2D(uAux, vUv + vec2(0.0, tx.y)).b;
    vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0005), N));
    vec3 Bn = cross(N, T);
    vec3 Np = normalize(N - 7.0 * ((hE - aux.b) * T + (hN - aux.b) * Bn) * (1.0 - water));

    float geo = dot(N, L);
    float lit = clamp(dot(Np, L), 0.0, 1.0);
    float dayMix = smoothstep(-0.14, 0.24, geo);

    vec3 day = texture2D(uDay, vUv).rgb;
    // Unsharp mask for crisper coastlines and terrain
    vec2 px = vec2(1.0 / 4096.0, 1.0 / 2048.0);
    vec3 soft = (texture2D(uDay, vUv + vec2(px.x, 0.0)).rgb + texture2D(uDay, vUv - vec2(px.x, 0.0)).rgb
      + texture2D(uDay, vUv + vec2(0.0, px.y)).rgb + texture2D(uDay, vUv - vec2(0.0, px.y)).rgb) * 0.25;
    day = clamp(day + (day - soft) * 0.6, 0.0, 1.0);
    day = mix(day, day * vec3(0.8, 1.15, 1.35) + vec3(0.0, 0.02, 0.05), water);
    // Soft cloud shadows on the land
    day *= 1.0 - 0.22 * smoothstep(0.34, 1.0, texture2D(uAux, vUv + vec2(0.003, 0.002)).g);
    vec3 dayCol = day * (0.46 + 0.92 * lit);

    // Sun glint on the ocean
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 80.0) * water;
    dayCol += vec3(0.92, 0.96, 1.0) * spec * 0.55;

    // City lights
    vec3 night = texture2D(uNight, vUv).rgb;
    vec3 nightCol = night * vec3(1.2, 0.95, 0.62) * 1.35 + day * 0.03;

    vec3 col = mix(nightCol, dayCol, dayMix);

    // Warm twilight band along the terminator
    float tw = exp(-pow(geo / 0.17, 2.0));
    col += vec3(0.1, 0.75, 0.7) * tw * 0.09 * (0.35 + 0.65 * lit);

    // Atmospheric scattering on the limb
    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    vec3 atmo = mix(vec3(0.20, 0.48, 1.0), vec3(0.25, 0.9, 0.8), tw * 0.6);
    col += atmo * fres * (0.22 + 0.78 * dayMix) * 0.9;

    // Vector overlays (premultiplied alpha)
    vec4 b = texture2D(uBorders, vUv);
    col = col * (1.0 - b.a * uBorderStrength * 0.55) + b.rgb * uBorderStrength * 0.55 * (0.4 + 0.6 * dayMix);
    vec4 hl = texture2D(uHighlight, vUv);
    col = col * (1.0 - hl.a) + hl.rgb + hl.rgb * hl.a * 0.15;

    // Fade in from space-blue while textures stream in
    vec3 placeholder = vec3(0.03, 0.09, 0.2) * (0.3 + 0.9 * clamp(geo, 0.0, 1.0));
    col = mix(placeholder, col, uReady);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const cloudFragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uAux;
  uniform vec3 uSun;
  uniform float uShift;
  uniform float uReady;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  void main() {
    float c = texture2D(uAux, vUv + vec2(uShift, 0.0)).g;
    c = smoothstep(0.34, 1.0, c);
    vec3 N = normalize(vNormalW);
    vec3 L = normalize(uSun);
    float geo = dot(N, L);
    float day = smoothstep(-0.16, 0.3, geo);
    float lit = 0.3 + 0.8 * clamp(geo, 0.0, 1.0);
    vec3 col = vec3(mix(0.04, lit, day));
    gl_FragColor = vec4(col, c * 0.82 * (0.22 + 0.78 * day) * uReady);
  }
`;

const atmosphereVertex = /* glsl */ `
  varying vec3 vNV;
  varying vec3 vVP;
  varying vec3 vNW;
  void main() {
    vNW = normalize(mat3(modelMatrix) * normal);
    vNV = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vVP = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

const atmosphereFragment = /* glsl */ `
  precision highp float;
  uniform vec3 uSun;
  varying vec3 vNV;
  varying vec3 vVP;
  varying vec3 vNW;
  void main() {
    float d = dot(normalize(vNV), normalize(vVP));
    float a = clamp(-d, 0.0, 1.0);
    float glow = pow(smoothstep(0.0, 0.45, a), 2.3);
    float sunSide = smoothstep(-0.4, 0.5, dot(normalize(vNW), normalize(uSun)));
    vec3 color = mix(vec3(0.14, 0.34, 0.9), vec3(0.42, 0.74, 1.0), sunSide);
    float k = clamp(glow * (0.12 + 0.88 * sunSide) * 0.85, 0.0, 1.0);
    // Alpha carries the intensity so the additive blend never paints an opaque disc
    gl_FragColor = vec4(color * 1.25, k);
  }
`;

export interface EarthRig {
  group: THREE.Group;
  uniforms: {
    sun: THREE.Vector3;
  };
  /** Place the sun slightly off the camera axis so the visible hemisphere is always lit. */
  setSunFromCamera: (camera: THREE.Camera) => void;
  setOverlays: (borders: THREE.Texture | null, highlight: THREE.Texture | null) => void;
  update: (dtSeconds: number) => void;
  stars: THREE.Points;
  dispose: () => void;
}

function makeStarSprite(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.7)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function emptyTexture(): THREE.DataTexture {
  const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1, THREE.RGBAFormat);
  t.needsUpdate = true;
  return t;
}

export function createEarthRig(
  renderer: THREE.WebGLRenderer,
  onReady?: () => void,
  starCount = 2600
): EarthRig {
  const group = new THREE.Group();
  const base = import.meta.env.BASE_URL ?? '/';
  const loader = new THREE.TextureLoader();
  const aniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  const sun = new THREE.Vector3(1, 0.4, 1).normalize();

  const loaded: THREE.Texture[] = [];
  const load = (file: string, wrapX = false, cb?: () => void) => {
    const tex = loader.load(`${base}textures/${file}`, () => cb?.());
    tex.anisotropy = aniso;
    tex.colorSpace = THREE.NoColorSpace;
    if (wrapX) tex.wrapS = THREE.RepeatWrapping;
    loaded.push(tex);
    return tex;
  };

  const blank = emptyTexture();
  const uniforms = {
    uDay: { value: blank as THREE.Texture },
    uNight: { value: blank as THREE.Texture },
    uAux: { value: blank as THREE.Texture },
    uBorders: { value: blank as THREE.Texture },
    uHighlight: { value: blank as THREE.Texture },
    uSun: { value: sun },
    uBorderStrength: { value: 1 },
    uReady: { value: 0 },
  };

  let pending = 3;
  const done = () => {
    pending -= 1;
    if (pending === 0) {
      uniforms.uReady.value = 1;
      cloudUniforms.uReady.value = 1;
      onReady?.();
    }
  };
  uniforms.uDay.value = load('earth-day.jpg', true, done);
  uniforms.uNight.value = load('earth-night.jpg', true, done);
  uniforms.uAux.value = load('earth-aux.jpg', true, done);

  const earthGeo = new THREE.SphereGeometry(EARTH_RADIUS, 160, 160);
  const earthMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader: earthFragment,
  });
  const earth = new THREE.Mesh(earthGeo, earthMat);
  group.add(earth);

  // Cloud shell
  const cloudUniforms = {
    uAux: uniforms.uAux,
    uSun: uniforms.uSun,
    uShift: { value: 0 },
    uReady: { value: 0 },
  };
  const cloudGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.007, 128, 128);
  const cloudMat = new THREE.ShaderMaterial({
    uniforms: cloudUniforms,
    vertexShader,
    fragmentShader: cloudFragment,
    transparent: true,
    depthWrite: false,
  });
  const clouds = new THREE.Mesh(cloudGeo, cloudMat);
  clouds.renderOrder = 2;
  group.add(clouds);

  // Atmosphere halo
  const atmoGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.12, 96, 96);
  const atmoMat = new THREE.ShaderMaterial({
    uniforms: { uSun: uniforms.uSun },
    vertexShader: atmosphereVertex,
    fragmentShader: atmosphereFragment,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  const atmosphere = new THREE.Mesh(atmoGeo, atmoMat);
  atmosphere.renderOrder = 3;
  group.add(atmosphere);

  // Stars
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 45 + Math.random() * 40;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    starPos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
    starPos[i * 3 + 2] = r * Math.cos(ph);
    const b = 0.35 + Math.pow(Math.random(), 3) * 0.65;
    const warm = Math.random();
    starCol[i * 3] = b * (0.85 + 0.15 * warm);
    starCol[i * 3 + 1] = b * 0.92;
    starCol[i * 3 + 2] = b * (1.0 - 0.15 * warm);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  const sprite = makeStarSprite();
  const starMat = new THREE.PointsMaterial({
    size: 0.55,
    map: sprite,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const stars = new THREE.Points(starGeo, starMat);
  group.add(stars);

  const camDir = new THREE.Vector3();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  const worldUp = new THREE.Vector3(0, 1, 0);

  return {
    group,
    uniforms: { sun },
    stars,
    setSunFromCamera(camera) {
      camDir.copy(camera.position).normalize();
      right.crossVectors(worldUp, camDir).normalize();
      up.crossVectors(camDir, right).normalize();
      sun.copy(camDir).addScaledVector(right, 0.62).addScaledVector(up, 0.26).normalize();
    },
    setOverlays(borders, highlight) {
      if (borders) uniforms.uBorders.value = borders;
      if (highlight) uniforms.uHighlight.value = highlight;
    },
    update(dt) {
      cloudUniforms.uShift.value += dt * 0.0006;
      stars.rotation.y += dt * 0.004;
    },
    dispose() {
      earthGeo.dispose();
      earthMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      sprite.dispose();
      blank.dispose();
      loaded.forEach((t) => t.dispose());
    },
  };
}
