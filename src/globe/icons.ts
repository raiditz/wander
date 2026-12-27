import * as THREE from 'three';

/** One shape per layer, drawn on a 64 x 64 grid: [SVG path, size on screen]. Planes and ships point up. */
export const SHAPES: Record<string, [string, number]> = {
  flights: ['M32 3c4 0 5 4 5 9v11l24 15v7l-24-7v11l8 7v5l-13-3-13 3v-5l8-7V38L3 45v-7l24-15V12c0-5 1-9 5-9z', 13],
  ships: ['M32 3c11 11 15 20 15 30v26H17V33c0-10 4-19 15-30z', 11],
  satellites: ['M24 20h16v24H24zM2 24h18v16H2zM44 24h18v16H44z', 14],
  quakes: ['M32 4a28 28 0 1 1-.1 0zM32 19a13 13 0 1 0 .1 0z', 13],
  events: ['M32 5l29 53H3z', 12],
  fires: ['M32 4c4 16 22 20 22 36a22 21 0 0 1-44 0c0-12 8-14 10-24 6 6 8 8 8 14 6-8 4-18 4-26z', 8],
  launches: ['M32 3c10 9 12 21 9 35l10 12v10l-13-7H26l-13 7V50l10-12C20 24 22 12 32 3z', 17],
  radio: ['M32 4l28 28-28 28L4 32z', 9],
  cameras: ['M5 18h13l6-9h16l6 9h13v37H5z', 10],
  places: ['M32 3l8 19 21 2-16 14 5 21-18-11-18 11 5-21L3 24l21-2z', 14],
  weather: ['M32 6a26 26 0 1 1-.1 0z', 10],
  air: ['M18 8h28l14 24-14 24H18L4 32z', 11],
  traffic: ['M8 8h48v48H8z', 9],
  transit: ['M13 5h38v47H13zM17 52h9v8h-9zM38 52h9v8h-9z', 10],
  bikes: ['M32 6a26 26 0 1 1-.1 0zM32 22a10 10 0 1 0 .1 0z', 9],
};

const textures: Record<string, THREE.Texture> = {};
const texture = (key: string) => {
  if (textures[key]) return textures[key];
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const path = new Path2D(SHAPES[key][0]);
  g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,.65)'; g.stroke(path);
  g.fillStyle = '#fff'; g.fill(path, 'evenodd');
  return (textures[key] = new THREE.CanvasTexture(c));
};

/** Point sprites that turn to face the screen direction of their "ahead" point. */
export const iconMaterial = (key: string, ratio: number) => new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: { map: { value: texture(key) }, size: { value: (SHAPES[key]?.[1] ?? 10) * ratio } },
  vertexShader: `
    attribute vec3 ahead; attribute vec3 tint; attribute float show; uniform float size; varying vec3 vTint; varying float vAngle;
    void main() {
      vec4 a = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      vec4 b = projectionMatrix * modelViewMatrix * vec4(ahead, 1.0);
      vec2 d = (b.xy / b.w - a.xy / a.w) * vec2(projectionMatrix[1][1] / projectionMatrix[0][0], 1.0);
      vAngle = dot(d, d) > 1e-12 ? atan(d.x, d.y) : 0.0;
      vTint = tint;
      gl_Position = a;
      // smaller when zoomed out, to limit clutter
      gl_PointSize = show * size * clamp(3.5 / length(cameraPosition), 0.6, 1.0);
    }`,
  fragmentShader: `
    uniform sampler2D map; varying vec3 vTint; varying float vAngle;
    void main() {
      vec2 p = vec2(gl_PointCoord.x - 0.5, 0.5 - gl_PointCoord.y);
      float c = cos(vAngle), s = sin(vAngle);
      vec4 t = texture2D(map, vec2(c * p.x - s * p.y, s * p.x + c * p.y) + 0.5);
      if (t.a < 0.05) discard; // hidden points have zero size
      gl_FragColor = vec4(vTint * t.rgb, t.a);
      #include <colorspace_fragment>
    }`,
});
