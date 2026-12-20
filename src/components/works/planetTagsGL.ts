/**
 * planetTagsGL — las formas de las etiquetas del planeta (WebGL2, sin librerías).
 *
 * Un solo lienzo por encima del globo. Cada etiqueta es un cuadrado con su propio shader:
 * la figura se calcula con distancias (bordes nítidos a cualquier tamaño) y el volumen se
 * pinta con degradados que pasan de la sombra a la luz con grano o con semitono, no con
 * un fundido liso. El grano va pegado a la figura y cambia 8 veces por segundo, como el
 * dibujo animado cuadro a cuadro. Lo que pasa por detrás del globo se recorta con su disco.
 *
 *   motion     bola negra que cambia de forma, con ondas de color por dentro y por fuera
 *   keyframe   un keyframe sobre una bola índigo: gira de golpe, con sus manijas de curva
 *   cube       cubo calado que gira, con una esfera adentro (trazado de rayos)
 *   star       la chispa de la IA, con el halo rojo y azul que se deshace en grano
 *   lens       rueda de color que se revuelve alrededor de un diafragma
 *   satellite  satélite que gotea pintura; las manchas quedan en la órbita (stain)
 *   cut        un disco cortado en clips que se corren cuando pasa el cabezal
 *   bars       ecualizador
 *   eye        un ojo que sigue al cursor y parpadea
 */
import type { TagShape } from '../../data/planet-tags';

export type GlShape = TagShape | 'stain';

export interface TagSprite {
  shape: GlShape;
  /** centro en px CSS dentro del lienzo (y hacia abajo) */
  x: number;
  y: number;
  /** diámetro del cuerpo en px CSS, con la profundidad y el hover ya aplicados */
  size: number;
  /** reloj propio de la forma, en segundos */
  time: number;
  alpha: number;
  /** profundidad, de -1 (atrás) a 1 (adelante) */
  z: number;
  hover: number;
  /** stain: edad 0..1 · satellite: rumbo en radianes */
  aux: number;
  /** color y contorno de cada mancha; en el satélite, el color de la próxima */
  seed: number;
  lookX: number;
  lookY: number;
}

export interface PlanetTagsGL {
  /** todas las formas ya compiladas (compilan en paralelo, sin trabar la página) */
  ready(): boolean;
  resize(w: number, h: number): void;
  /** disco del globo, en px CSS del lienzo */
  draw(sprites: TagSprite[], count: number, disc: { x: number; y: number; r: number }, seconds: number): void;
  destroy(): void;
}

/** cuánto sobresale el cuadrado del cuerpo de la figura (halos, ondas, manijas) */
const REACH = 1.75;

const VERT = `#version 300 es
in vec2 aPos;
uniform vec2 uRes;
uniform vec2 uC;
uniform float uHalf;
out vec2 vP;
void main(){
  vP = aPos;
  vec2 px = uC + aPos * uHalf;
  gl_Position = vec4(px / uRes * 2. - 1., 0., 1.);
}`;

const HEAD = `#version 300 es
precision highp float;
precision highp int;
in vec2 vP;
uniform vec2 uC;        // centro, px físicos (y hacia arriba), entero: el grano no tiembla
uniform vec3 uDisc;     // globo: centro y radio
uniform float uBehind;  // 1 = detrás del globo
uniform float uDpr, uPx, uT, uA, uH, uAux, uSeed;
uniform int uFrame;
uniform vec2 uLook;
out vec4 o;

const vec3 INK = vec3(.098,.082,.063);
const vec3 PAPER = vec3(.949,.937,.902);
const float PI = 3.14159265;

/* la de GLSL no está definida con los bordes al revés (1 → 0), y acá se usa así */
float ss(float a, float b, float x){ x = clamp((x - a) / (b - a), 0., 1.); return x * x * (3. - 2. * x); }
#define smoothstep ss

float hash(ivec2 c, int s){
  uvec3 v = uvec3(uint(c.x + 8192), uint(c.y + 8192), uint(s));
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z;
  return float(v.x) / 4294967295.;
}
float G;                                   // grano de este píxel, 0..1
/* el paso de 0 a 1 se resuelve en granos, no en un fundido */
float dz(float x){ x = x * 1.3 - .15; return smoothstep(G - .15, G + .15, x); }
/* semitono: puntos que crecen con x; cell en px CSS */
float ht(float x, float cell){
  vec2 p = mat2(.819, -.574, .574, .819) * (gl_FragCoord.xy - uC) / (cell * uDpr);
  float r = sqrt(clamp(x, 0., 1.)) * .74, a = .7 / (cell * uDpr);
  return 1. - smoothstep(r - a, r + a, length(fract(p) - .5));
}
float cov(float d){ return clamp(.5 - d / uPx, 0., 1.); }
void over(inout vec4 b, vec3 c, float a){ b = vec4(c * a, a) + b * (1. - a); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float io(float x){ x = clamp(x, 0., 1.); return x < .5 ? 8. * x * x * x * x : 1. - pow(-2. * x + 2., 4.) / 2.; }
float back(float x){ x = clamp(x, 0., 1.) - 1.; return 1. + 2.4 * x * x * x + 1.4 * x * x; }
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float seg(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)); }
vec3 hue(float i){
  int k = int(mod(i + 60., 6.));
  if (k == 0) return vec3(1., .16, .62);
  if (k == 1) return vec3(1., .5, .13);
  if (k == 2) return vec3(1., .82, .25);
  if (k == 3) return vec3(.1, .85, .98);
  if (k == 4) return vec3(.24, .36, 1.);
  return vec3(.62, .34, 1.);
}
vec4 shape(vec2 p);
void main(){
  G = hash(ivec2(floor((gl_FragCoord.xy - uC) / max(1., floor(uDpr + .3)))), uFrame);
  vec4 c = shape(vP * ${REACH.toFixed(2)});
  float inside = 1. - smoothstep(uDisc.z, uDisc.z + 1.5 * uDpr, length(gl_FragCoord.xy - uDisc.xy));
  o = c * uA * (1. - inside * uBehind);
}
`;

const SHAPES: Record<GlShape, string> = {
  motion: `
float form(float a, float k){
  k = mod(k, 5.);
  if (k < .5) return .94;
  if (k < 1.5) return .95 + .17 * cos(3. * a);
  if (k < 2.5) return .86 * pow(pow(abs(cos(a)), 4.) + pow(abs(sin(a)), 4.), -.25);
  if (k < 3.5) return inversesqrt(cos(a) * cos(a) / 1.32 + sin(a) * sin(a) / .46);
  return .93 + .12 * cos(5. * a);
}
vec4 shape(vec2 p){
  // la metamorfosis: cada forma se sostiene un instante y se derrite en la siguiente
  float c = uT * .4, k = floor(c), m = io(smoothstep(.3, 1., fract(c)));
  vec2 q = rot(uT * .22) * p;
  float a = atan(q.y, q.x), r = length(q);
  float R = mix(form(a, k), form(a, k + 1.), m);
  R += (.035 + .05 * uH) * sin(2. * a + uT * 1.9) + .028 * sin(3. * a - uT * 2.6);
  float d = (r - R) * .9;
  vec4 col = vec4(0.);

  // ondas hacia afuera, con el contorno de la propia bola
  for (int i = 0; i < 3; i++) {
    float f = fract(uT * .3 + float(i) / 3.), id = floor(uT * .3 + float(i) / 3.) + float(i) * 2.;
    float w = abs(d - .06 - f * .62);
    over(col, hue(id), cov(w - .035 * (1. - f * .6)) * dz((1. - f) * 1.15) * smoothstep(0., .08, f));
  }
  // cuerpo
  over(col, PAPER, cov(d - .05));
  vec3 b = vec3(.04, .032, .06);
  vec2 w = p + .2 * vec2(sin(p.y * 2.6 + uT * .9), cos(p.x * 2.2 - uT * .75));
  float s = (w.y * 1.1 + w.x * .42 + .3 * sin(w.x * 2.7 + uT * 1.1)) * 1.35 - uT * (.3 + .25 * uH);
  float id = floor(s), f = fract(s);
  float crest = smoothstep(0., uPx * 2.6, f);
  float lit = pow(1. - f, 1.55) * smoothstep(.02, .34, -d);
  vec3 h = mix(hue(id), hue(id + 1.), dz(f * 2.4));
  b = mix(b, h, dz(lit * 1.18) * crest);
  // brillo de esfera, arriba a la izquierda
  float g = smoothstep(.5, 0., length(p - vec2(-.38, .5))) * step(d, -.12);
  b = mix(b, vec3(.8, .78, .9), dz(g * .42));
  over(col, b, cov(d));
  return col;
}`,

  keyframe: `
vec4 shape(vec2 p){
  float c = uT / 2.3, k = floor(c), f = fract(c);
  float e = back(clamp((f - .5) / .34, 0., 1.));
  float hit = exp(-pow((f - .62) * 9., 2.));
  vec4 col = vec4(0.);

  // las manijas de la curva: se inclinan con cada keyframe
  vec2 h = rot(mix(.32, -.32, mod(k, 2.) < .5 ? e : 1. - e)) * p;
  over(col, INK, cov(abs(h.y) - .016) * step(abs(h.x), 1.5));
  for (int i = 0; i < 2; i++) {
    float x = i == 0 ? -1.5 : 1.5;
    float n = length(h - vec2(x, 0.)) - .1;
    over(col, PAPER, cov(n));
    over(col, INK, cov(abs(n) - .02));
  }
  // la bola se aplasta con el golpe
  vec2 q = p / vec2(1. + .12 * hit, 1. - .12 * hit);
  float d = length(q) - .95;
  over(col, PAPER, cov(d - .05));
  vec3 n = vec3(q / .95, sqrt(max(0., 1. - dot(q, q) / .9025)));
  float la = 2.5 + 1.2 * (k + e) ;
  float l = dot(n, normalize(vec3(cos(la) * .9, .5 + .3 * sin(la), .55))) * .5 + .5;
  vec3 b = mix(vec3(.11, .07, .42), vec3(.24, .17, .84), dz(smoothstep(.08, .62, l)));
  b = mix(b, vec3(.62, .53, 1.), dz(smoothstep(.58, 1.05, l)));
  over(col, b, cov(d));

  // el keyframe: medio giro en 3D por golpe
  float turn = PI * (k + e), sx = cos(turn);
  vec2 s = q / (1. + .16 * hit + .12 * uH);
  float W = .62 * max(abs(sx), .06), H = .5;
  float D = (abs(s.x) / W + abs(s.y) / H - 1.) * W * H / length(vec2(W, H));
  D -= .03;
  // sombra del rombo sobre la bola, en semitono
  vec2 u = s - vec2(.1, -.12);
  float S = (abs(u.x) / W + abs(u.y) / H - 1.) * W * H / length(vec2(W, H));
  over(col, vec3(.08, .05, .32), ht(smoothstep(.26, -.12, S) * .8, 4.) * cov(d));
  float side = s.x / W * sign(sx);
  vec3 o1 = mix(vec3(.78, .42, .12), vec3(1., .68, .34), dz(side < 0. ? -side * 1.25 : .55 + .45 * side));
  o1 = mix(o1, vec3(1., .96, .88), dz(smoothstep(.5, .98, abs(s.y) / H)));
  over(col, o1, cov(D) * cov(d));
  return col;
}`,

  cube: `
mat3 R3;
float carve(vec3 p){
  vec3 q = abs(p) - .56;
  float box = length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - .1;
  return max(box, .77 - length(p));
}
vec2 scene(vec3 p){
  p = R3 * p;
  float a = carve(p), b = length(p) - (.46 + .05 * sin(uT * 2.));
  return a < b ? vec2(a, 0.) : vec2(b, 1.);
}
vec4 shape(vec2 p){
  // giro con pausas: un cuarto de vuelta y descansa
  float c = uT / 3.2, y = (floor(c) + io(fract(c) * 1.25)) * PI * .5 + .62 + uT * .12;
  float x = .58 + .12 * sin(uT * .7);
  mat3 Y = mat3(cos(y), 0., sin(y), 0., 1., 0., -sin(y), 0., cos(y));
  mat3 X = mat3(1., 0., 0., 0., cos(x), -sin(x), 0., sin(x), cos(x));
  R3 = Y * X;
  vec4 col = vec4(0.);
  vec3 ro = vec3(p, 3.), rd = vec3(0., 0., -1.);
  float t = 1.2, near = 9.;
  vec2 h = vec2(1., 0.);
  for (int i = 0; i < 44; i++) {
    h = scene(ro + rd * t);
    near = min(near, h.x);
    if (h.x < .0015 || t > 5.) break;
    t += h.x * .92;
  }
  bool hit = t < 5. && h.x < .01;
  // contorno de papel alrededor de la silueta
  over(col, PAPER, 1. - smoothstep(.04, .04 + uPx, near));
  if (hit) {
    vec3 P = ro + rd * t;
    vec2 e = vec2(.002, 0.);
    vec3 n = normalize(vec3(
      scene(P + e.xyy).x - scene(P - e.xyy).x,
      scene(P + e.yxy).x - scene(P - e.yxy).x,
      scene(P + e.yyx).x - scene(P - e.yyx).x));
    vec3 L = normalize(vec3(-.6, .72, .5));
    float l = dot(n, L) * .5 + .5;
    // hueco: lo de adentro queda más oscuro
    float ao = clamp(scene(P + n * .22).x / .22, 0., 1.);
    l *= mix(.45, 1., ao);
    vec3 b;
    if (h.y < .5) {
      b = mix(vec3(.15, .08, .42), vec3(.86, .1, .5), dz(smoothstep(.1, .5, l)));
      b = mix(b, vec3(1., .47, .3), dz(smoothstep(.42, .72, l)));
      b = mix(b, vec3(1., .84, .44), dz(smoothstep(.68, 1., l)));
    } else {
      b = mix(vec3(.05, .2, .66), vec3(.1, .8, .96), dz(smoothstep(.15, .62, l)));
      b = mix(b, vec3(.95, 1., 1.), dz(smoothstep(.72, 1.02, l)));
    }
    over(col, b, 1.);
  }
  return col;
}`,

  star: `
/* cuatro puntas entre arcos de círculo, con distancia exacta: el halo sale redondo */
float star(vec2 p, float L){
  p = abs(p) / L;
  if (p.y > p.x) p = p.yx;
  const vec2 C = vec2(1.1);
  vec2 v = p - C, t = vec2(1., 0.) - C;
  float d = t.x * v.y - t.y * v.x <= 0. ? length(t) - length(v) : length(p - vec2(1., 0.));
  return (d - .075) * L;
}
vec4 shape(vec2 p){
  float c = uT / 3.6, e = io(clamp((fract(c) - .62) / .38, 0., 1.));
  float beat = .5 + .5 * sin(uT * 2.4);
  mat2 M = rot(-PI * .5 * e + .07 * sin(uT * 1.1));
  // los brazos respiran alternados
  vec2 K = vec2(1. + .1 * sin(uT * 2.4), 1. - .1 * sin(uT * 2.4)) * (1. + .05 * uH);
  float d = star((M * p) / K, .95);
  // dos halos: azul corrido hacia abajo y rojo pegado al borde; los dos mueren en grano
  float db = star((M * (p + vec2(0., .15))) / K, .95);
  vec4 col = vec4(0.);
  over(col, vec3(.22, .28, .98), dz(smoothstep(.46, .02, db) * .85));
  over(col, vec3(1., .2, .1), dz(smoothstep(.27 + .1 * beat, .03, d) * 1.1));
  over(col, vec3(1., .6, .46), dz(smoothstep(.1, 0., d)));
  // filo violeta, adentro blanco, y un resto de sol en el brazo de abajo
  vec3 b = mix(vec3(.34, .22, .95), vec3(.74, .76, 1.), dz(smoothstep(.015, .09, -d)));
  b = mix(b, vec3(1.), dz(smoothstep(.06, .17, -d)));
  b = mix(b, vec3(1., .85, .36), dz(smoothstep(.08, .8, -p.y) * smoothstep(.3, 0., abs(p.x))));
  over(col, b, cov(d));
  // la chispa chica, que titila a contratiempo
  float tw = .5 + .5 * sin(uT * 2.4 + 2.4);
  float s = star(p - vec2(.98, .98), .2 + .2 * tw);
  over(col, vec3(1., .2, .1), dz(smoothstep(.14, 0., s) * .9));
  over(col, vec3(1., .95, .86), cov(s));
  return col;
}`,

  lens: `
vec3 wheel(float i){
  int k = int(mod(i + 60., 6.));
  if (k == 0) return vec3(1., .38, .9);
  if (k == 1) return vec3(.72, .22, .95);
  if (k == 2) return vec3(.06, .83, .97);
  if (k == 3) return vec3(.55, .95, .22);
  if (k == 4) return vec3(.94, .93, .18);
  return vec3(1., .58, .16);
}
/* la sombra de cada color es su vecino más oscuro, no gris: amarillo → naranja, lima → verde */
vec3 wheelShade(float i){
  int k = int(mod(i + 60., 6.));
  if (k == 0) return vec3(.8, .06, .66);
  if (k == 1) return vec3(.36, .06, .74);
  if (k == 2) return vec3(.02, .42, .88);
  if (k == 3) return vec3(.06, .62, .34);
  if (k == 4) return vec3(.98, .56, .04);
  return vec3(.93, .2, .16);
}
vec4 shape(vec2 p){
  float r = length(p), a = atan(p.y, p.x);
  float d = r - .97;
  vec4 col = vec4(0.);
  over(col, PAPER, cov(d - .05));
  // la rueda se revuelve: el ángulo se tuerce con el radio
  float s = (a + .75 * sin(r * 4.2 - uT * .9) + uT * (.35 + .5 * uH)) / (2. * PI) * 6.;
  s += .22 * sin(a * 3. + uT * 1.3);
  float id = floor(s), f = fract(s);
  float m = dz(smoothstep(.35, 1., f));
  vec3 b = mix(wheel(id), wheel(id + 1.), m);
  // sombra de abajo a la derecha, en semitono, y luz en grano del otro lado
  float sh = smoothstep(-.1, 1.05, dot(p, vec2(.62, -.78)));
  b = mix(b, mix(wheelShade(id), wheelShade(id + 1.), m), ht(sh * .92, 4.));
  b = mix(b, vec3(1.), dz(smoothstep(.55, 1.1, dot(p, vec2(-.62, .78))) * .75));
  over(col, b, cov(d));
  // el cuerpo azul, de borde líquido
  float ri = .58 + .06 * sin(3. * a + uT * 1.5) + .035 * sin(5. * a - uT * 1.1);
  float di = r - ri;
  vec3 c = mix(vec3(.02, .1, .62), vec3(.1, .42, 1.), dz(smoothstep(-.6, .6, p.y * .9 - p.x * .4 + .25 * sin(uT))));
  over(col, c, cov(di));
  // diafragma: seis hojas que abren y cierran
  float open = .25 + .1 * sin(uT * 1.2) + .08 * uH;
  vec2 q = rot(uT * .4) * p;
  float h = -9.;
  for (int i = 0; i < 3; i++) { q = rot(PI / 3.) * q; h = max(h, abs(q.x)); }
  over(col, vec3(1.), cov(h - open));
  return col;
}`,

  satellite: `
vec4 shape(vec2 p){
  vec4 col = vec4(0.);
  vec2 q = rot(uAux + .14 * sin(uT * 1.3)) * p;
  // la gota que se junta antes de soltar la próxima mancha (uLook.x: 0..1)
  float g = uLook.x;
  vec2 dp = p - vec2(.04 * sin(uT * 3.), -.42 - .4 * g * g);
  float drop = length(dp * vec2(1., 1. - .18 * g)) - .27 * smoothstep(0., .7, g);
  float nb = length(p) - .5;
  float neck = smin(drop, nb, .28 * g + .01);
  // paneles
  float pan = min(sdBox(q - vec2(1.03, 0.), vec2(.43, .31), .05), sdBox(q + vec2(1.03, 0.), vec2(.43, .31), .05));
  float arm = sdBox(q, vec2(.66, .04), .01);
  vec2 ant = vec2(.0, .5);
  float an = min(seg(q, ant, ant + vec2(0., .34)) - .022, length(q - ant - vec2(0., .4)) - .075);
  over(col, PAPER, cov(min(min(min(pan, arm), an), nb) - .055));
  over(col, INK, cov(min(arm, an)));
  // cada panel: una hoja índigo con un brillo que la cruza
  vec2 u = vec2(abs(q.x) - 1.03, q.y);
  float sheen = smoothstep(.34, 0., abs(u.x * .7 + u.y + .75 * sin(uT * .9)));
  vec3 b = mix(vec3(.13, .1, .5), vec3(.3, .32, .98), dz(smoothstep(-.45, .4, u.y + .25 * u.x)));
  b = mix(b, vec3(.72, .86, 1.), dz(sheen * .85));
  float grid = min(min(abs(u.x - .145), abs(u.x + .145)), abs(u.y));
  b = mix(b, PAPER, cov(grid - .014) * .9);
  over(col, b, cov(pan));
  // la pintura que va a caer
  over(col, mix(hue(uSeed), hue(uSeed) * .62, dz(smoothstep(.1, -.35, dp.y + dp.x * .4) * .7)), cov(neck) * cov(-nb));
  // el cuerpo: esfera con un cinturón
  vec3 n = vec3(p / .5, sqrt(max(0., 1. - dot(p, p) / .25)));
  float l = dot(n, normalize(vec3(-.6, .7, .55))) * .5 + .5;
  vec3 k = mix(vec3(.42, .02, .4), vec3(1., .17, .62), dz(smoothstep(.1, .6, l)));
  k = mix(k, vec3(1., .78, .86), dz(smoothstep(.66, 1.04, l)));
  float belt = abs(q.y + .06 * sqrt(max(0., .25 - q.x * q.x))) - .085;
  vec3 y = mix(vec3(.85, .33, .05), vec3(1., .8, .28), dz(smoothstep(.2, .85, l)));
  k = mix(k, y, cov(belt));
  over(col, k, cov(nb));
  return col;
}`,

  stain: `
float rnd(float n){ return fract(sin(n * 12.9898 + uSeed * 78.233) * 43758.5453); }
vec4 shape(vec2 p){
  float a = atan(p.y, p.x), r = length(p);
  float R = .76 + .11 * sin(2. * a + rnd(1.) * 6.3) + .1 * sin(3. * a + rnd(2.) * 6.3) + .05 * sin(5. * a + rnd(3.) * 6.3) + .03 * sin(9. * a + rnd(4.) * 6.3);
  float d = (r - R) * .85;
  // salpicaduras
  for (int i = 0; i < 5; i++) {
    float f = float(i), an = (f + rnd(10. + f) * .8) * 1.2566, rr = 1.12 + .34 * rnd(20. + f);
    d = smin(d, length(p - rr * vec2(cos(an), sin(an))) - (.06 + .12 * rnd(30. + f)), .16);
  }
  vec3 c = hue(uSeed), e = hue(uSeed + 1.);
  // del color pleno al siguiente, con el borde más cargado, como la tinta al secarse
  vec3 b = mix(c, e, dz(smoothstep(-.5, .9, p.x * cos(uSeed) + p.y * sin(uSeed * 1.7))));
  b = mix(b, b * .68, ht(smoothstep(-.3, .02, d) * .55, 3.6));
  // se seca y se deshace en grano
  float keep = 1. - smoothstep(.45, 1., uAux);
  vec4 col = vec4(0.);
  over(col, b, cov(d) * (uAux < .45 ? 1. : dz(keep * 1.05)));
  return col;
}`,

  cut: `
vec4 shape(vec2 p){
  float T = 3.4, c = uT / T, k = floor(c), f = fract(c);
  vec2 q = rot(-.3) * p;
  // el cabezal cruza y cada clip se corre a su paso; después vuelven a su lugar
  float head = mix(-1.45, 1.45, io(f / .46));
  float outk = io((f - .16) / .26) * (1. - io((f - .68) / .28));
  vec4 col = vec4(0.);
  float sg = mod(k, 2.) < .5 ? 1. : -1.;
  for (int i = 0; i < 3; i++) {
    float y = float(i) - 1.;
    float dx = (y == 0. ? .42 : (y < 0. ? -.3 : -.2)) * sg * outk * (1. + .3 * uH);
    vec2 u = q - vec2(dx, y * .075 * outk);
    float disc = length(u) - .95;
    float band = abs(u.y - y * .62) - .31;
    float d = max(disc, y == 0. ? band : (y < 0. ? u.y + .31 : .31 - u.y));
    d += .004;
    over(col, PAPER, cov(d - .045));
  }
  for (int i = 0; i < 3; i++) {
    float y = float(i) - 1.;
    float dx = (y == 0. ? .42 : (y < 0. ? -.3 : -.2)) * sg * outk * (1. + .3 * uH);
    vec2 u = q - vec2(dx, y * .075 * outk);
    float disc = length(u) - .95;
    float band = abs(u.y - y * .62) - .31;
    float d = max(disc, y == 0. ? band : (y < 0. ? u.y + .31 : .31 - u.y)) + .004;
    vec3 n = vec3(u / .95, sqrt(max(0., 1. - dot(u, u) / .9025)));
    float l = dot(n, normalize(vec3(.75 * cos(uT * .5), .55, .5))) * .5 + .5;
    vec3 b;
    if (y == 0.) { b = mix(vec3(.2, .13, .48), vec3(.5, .42, .92), dz(smoothstep(.2, .7, l))); b = mix(b, vec3(.94, .92, 1.), dz(smoothstep(.62, 1., l))); }
    else { b = mix(vec3(.86, .03, .46), vec3(1., .36, .72), dz(smoothstep(.12, .6, l))); b = mix(b, vec3(1., .93, .97), dz(smoothstep(.6, 1.02, l))); }
    over(col, b, cov(d));
  }
  // cabezal de reproducción
  float on = smoothstep(0., .05, f) * (1. - smoothstep(.44, .5, f));
  float ln = abs(p.x - head) - .022;
  over(col, INK, cov(max(ln, abs(p.y) - 1.3)) * on);
  vec2 t = p - vec2(head, 1.36);
  over(col, INK, cov(max(abs(t.x) * .86 - (t.y + .14) * .6, t.y - .1)) * on);
  return col;
}`,

  bars: `
float n1(float x){ float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(hash(ivec2(int(i), 7), 3), hash(ivec2(int(i) + 1, 7), 3), f); }
vec4 shape(vec2 p){
  vec4 col = vec4(0.);
  float D = 9.; float H = 0.; float X = 0.;
  for (int i = 0; i < 5; i++) {
    float x = (float(i) - 2.) * .47;
    float env = 1. - .16 * abs(float(i) - 2.);
    float h = (.28 + .86 * pow(n1(uT * 2.6 + float(i) * 17.3), 1.15)) * env + .08 * uH;
    float d = sdBox(p - vec2(x, 0.), vec2(.18, h), .18);
    if (d < D) { D = d; H = h; X = p.x - x; }
  }
  over(col, PAPER, cov(D - .055));
  // cada barra: azul arriba, sol abajo; el límite sube y baja con el volumen
  float v = p.y / max(H, .2);
  vec3 b = mix(vec3(1., .68, .2), vec3(.22, .28, .95), dz(smoothstep(-.75, .35, p.y + .25 * sin(uT * 1.4 + p.x * 2.))));
  b = mix(b, vec3(1., .9, .55), dz(smoothstep(-.35, -1., v) * .9));
  b = mix(b, vec3(.1, .08, .46), dz(smoothstep(-.02, .2, X) * .75));
  b = mix(b, vec3(.66, .78, 1.), dz(smoothstep(.02, .16, -X) * smoothstep(0., 1., v) * .8));
  over(col, b, cov(D));
  return col;
}`,

  eye: `
vec4 shape(vec2 p){
  // parpadeo: cada tanto, y a veces doble
  float c = uT / 4.3, f = fract(c) * 4.3;
  float bl = exp(-pow((f - 3.7) * 11., 2.));
  if (mod(floor(c), 3.) > 1.5) bl = max(bl, exp(-pow((f - 4.02) * 11., 2.)));
  float W = 1.36, H = mix(.84 + .12 * uH, .07, bl);
  float R = (W * W + H * H) / (2. * H);
  float d = max(length(p - vec2(0., H - R)) - R, length(p - vec2(0., R - H)) - R);
  vec4 col = vec4(0.);
  over(col, PAPER, cov(d - .07));
  // el blanco del ojo, con la sombra del párpado en semitono
  vec3 w = mix(vec3(1.), vec3(.68, .7, .86), ht(smoothstep(.1, .95, p.y / max(H, .1)) * .62, 4.));
  over(col, w, cov(d));
  // el iris: un planeta azul con franjas, que mira
  vec2 q = p - uLook * vec2(.48, .24);
  float r = length(q), ir = .57, e = cov(r - ir) * cov(d);
  float wv = q.y + .07 * sin(q.x * 5. + uT * 1.3) + .03 * sin(q.x * 11. - uT);
  float s = fract(wv * 2.1 - uT * .12), id = floor(wv * 2.1 - uT * .12);
  vec3 a1 = mod(id, 2.) < .5 ? vec3(.27, .37, .9) : vec3(.15, .2, .52);
  vec3 a2 = mod(id, 2.) < .5 ? vec3(.3, .55, 1.) : vec3(.27, .37, .9);
  vec3 b = mix(a1, a2, dz(s));
  b = mix(b, vec3(.07, .08, .26), dz(smoothstep(.1, -.75, dot(q, normalize(vec2(-.6, .75)))) * .85));
  over(col, b, e);
  over(col, vec3(.05, .05, .12), cov(r - (.25 + .05 * sin(uT * .8) + .06 * uH)) * cov(d));
  over(col, vec3(1.), cov(abs(length(q - vec2(-.16, .2)) - .1) - .03) * cov(d));
  // párpados en tinta
  over(col, INK, cov(abs(d + .02) - .04));
  return col;
}`,
};

interface Prog {
  p: WebGLProgram;
  ok: boolean | null;
  u: Record<string, WebGLUniformLocation | null>;
}

const UNIFORMS = ['uRes', 'uC', 'uHalf', 'uDisc', 'uBehind', 'uDpr', 'uPx', 'uT', 'uA', 'uH', 'uAux', 'uSeed', 'uFrame', 'uLook'];

/** null si el navegador no tiene WebGL2: las etiquetas usan su color plano (PlanetHero) */
export function createPlanetTagsGL(canvas: HTMLCanvasElement, onRestore: () => void): PlanetTagsGL | null {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, stencil: false });
  if (!gl) return null;

  let progs = {} as Record<GlShape, Prog>;
  let quad: WebGLBuffer | null = null;
  let par: { COMPLETION_STATUS_KHR: number } | null = null;

  const build = () => {
    par = gl.getExtension('KHR_parallel_shader_compile');
    quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const vs = sh(gl.VERTEX_SHADER, VERT);
    progs = {} as Record<GlShape, Prog>;
    (Object.keys(SHAPES) as GlShape[]).forEach((k) => {
      const p = gl.createProgram()!;
      const fs = sh(gl.FRAGMENT_SHADER, HEAD + SHAPES[k]);
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.bindAttribLocation(p, 0, 'aPos');
      gl.linkProgram(p);
      // no se pregunta el resultado acá: preguntar obliga a esperar al compilador
      progs[k] = { p, ok: null, u: {} };
    });
  };

  const settle = (k: GlShape): boolean => {
    const g = progs[k];
    if (g.ok !== null) return g.ok;
    if (par && !gl.getProgramParameter(g.p, par.COMPLETION_STATUS_KHR)) return false;
    g.ok = Boolean(gl.getProgramParameter(g.p, gl.LINK_STATUS));
    if (g.ok) UNIFORMS.forEach((n) => (g.u[n] = gl.getUniformLocation(g.p, n)));
    else if (import.meta.env.DEV && !gl.isContextLost()) {
      const logs = (gl.getAttachedShaders(g.p) ?? []).map((s) => gl.getShaderInfoLog(s)).join('\n');
      console.error(`[planetTags] ${k}:`, gl.getProgramInfoLog(g.p), logs);
    }
    return g.ok;
  };

  build();

  let W = 1;
  let H = 1;
  let dpr = 1;
  const order: number[] = [];

  const lost = (e: Event) => e.preventDefault();
  const restored = () => {
    build();
    onRestore();
  };
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', restored);

  return {
    ready: () => (Object.keys(SHAPES) as GlShape[]).every((k) => settle(k) || progs[k].ok === false),
    resize(w, h) {
      // el lienzo es grande y las formas chicas: 1.5 alcanza en escritorio
      dpr = Math.min(window.devicePixelRatio || 1, w < 640 ? 2 : 1.5);
      W = w;
      H = h;
      const pw = Math.max(1, Math.round(w * dpr));
      const ph = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== pw) canvas.width = pw;
      if (canvas.height !== ph) canvas.height = ph;
    },
    draw(sprites, count, disc, seconds) {
      if (gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      order.length = count;
      for (let i = 0; i < count; i++) order[i] = i;
      // las manchas primero: son pintura sobre la órbita y nunca tapan una etiqueta
      const rank = (s: TagSprite) => (s.shape === 'stain' ? s.z - 4 : s.z);
      order.sort((a, b) => rank(sprites[a]) - rank(sprites[b]));
      const frame = Math.floor(seconds * 8) % 4096;
      for (let n = 0; n < count; n++) {
        const s = sprites[order[n]];
        if (s.alpha <= 0 || s.size <= 1 || !settle(s.shape)) continue;
        const { p, u } = progs[s.shape];
        const half = (s.size / 2) * REACH * dpr;
        gl.useProgram(p);
        gl.uniform2f(u.uRes, canvas.width, canvas.height);
        gl.uniform2f(u.uC, Math.round(s.x * dpr), Math.round((H - s.y) * dpr));
        gl.uniform1f(u.uHalf, half);
        gl.uniform3f(u.uDisc, disc.x * dpr, (H - disc.y) * dpr, disc.r * dpr);
        // el paso de adelante a atrás se funde (en el teléfono ocurre cerca del borde)
        gl.uniform1f(u.uBehind, Math.max(0, Math.min(1, -s.z / 0.12)));
        gl.uniform1f(u.uDpr, dpr);
        gl.uniform1f(u.uPx, REACH / half);
        gl.uniform1f(u.uT, s.time);
        gl.uniform1f(u.uA, s.alpha);
        gl.uniform1f(u.uH, s.hover);
        gl.uniform1f(u.uAux, s.aux);
        gl.uniform1f(u.uSeed, s.seed);
        gl.uniform1i(u.uFrame, frame);
        gl.uniform2f(u.uLook, s.lookX, s.lookY);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    },
    destroy() {
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      (Object.keys(progs) as GlShape[]).forEach((k) => gl.deleteProgram(progs[k].p));
      gl.deleteBuffer(quad);
    },
  };
}
