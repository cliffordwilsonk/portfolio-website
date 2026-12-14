/**
 * Builds public/rive/pencil.riv, the pencil buddy in the home page hero.
 * Run with `node scripts/make-pencil-riv.mjs` after changing anything here.
 *
 * A .riv file is a header followed by a flat list of objects. Each object is a
 * type key, then (property key, value) pairs, then 0. Keys come from
 * rive-app/rive-runtime, include/rive/generated/*_base.hpp.
 *
 * State machine "Buddy" inputs:
 *   lookX, lookY  number 0..100, where the eyes point (50 is straight ahead)
 *   tap           trigger, hop and spin
 *   night         boolean, shows the nightcap
 */
import { mkdirSync, writeFileSync } from 'node:fs';

/* ---------------- Binary encoding ---------------- */
const uint = (v) => {
  const out = [];
  do {
    let b = v & 0x7f;
    v >>>= 7;
    if (v) b |= 0x80;
    out.push(b);
  } while (v);
  return out;
};
const float = (v) => [...new Uint8Array(new Float32Array([v]).buffer)];
const color = (v) => [...new Uint8Array(new Uint32Array([v]).buffer)];
const string = (v) => [...uint(Buffer.byteLength(v)), ...Buffer.from(v)];

/** property name -> [property key, encoder] */
const PROPS = {
  name: [4, string], parentId: [5, uint], width: [7, float], height: [8, float],
  x: [13, float], y: [14, float], rotation: [15, float], scaleX: [16, float], scaleY: [17, float], opacity: [18, float],
  pathWidth: [20, float], pathHeight: [21, float], vx: [24, float], vy: [25, float], radius: [26, float],
  cornerRadius: [31, float], isClosed: [32, uint], color: [37, color], thickness: [47, float], cap: [48, uint], join: [49, uint],
  objectId: [51, uint], propertyKey: [53, uint], animationName: [55, string], fps: [56, uint], duration: [57, uint], loop: [59, uint],
  x1: [63, float], y1: [64, float], x2: [65, float], y2: [66, float],
  frame: [67, uint], interpolationType: [68, uint], interpolatorId: [69, uint], value: [70, float],
  inRotation: [84, float], inDistance: [85, float], outRotation: [86, float], outDistance: [87, float],
  componentName: [138, string], numberValue: [140, float], animationId: [149, uint], stateToId: [151, uint], flags: [152, uint],
  inputId: [155, uint], opValue: [156, uint], mixDuration: [158, uint], exitTime: [160, uint], blendValue: [166, float],
  blendInputId: [167, uint], blendAnimationId: [165, uint],
};

const TYPE = {
  Artboard: 1, Node: 2, Shape: 3, Ellipse: 4, StraightVertex: 5, CubicDetachedVertex: 6, Rectangle: 7, PointsPath: 16,
  SolidColor: 18, Fill: 20, Backboard: 23, KeyedObject: 25, KeyedProperty: 26, CubicEaseInterpolator: 28, KeyFrameDouble: 30,
  LinearAnimation: 31, Stroke: 24, StateMachine: 53, StateMachineNumber: 56, StateMachineLayer: 57, StateMachineTrigger: 58,
  StateMachineBool: 59, AnimationState: 61, AnyState: 62, EntryState: 63, ExitState: 64, StateTransition: 65,
  TransitionTriggerCondition: 68, TransitionBoolCondition: 71, BlendAnimation1D: 75, BlendState1DInput: 76,
};

const bytes = [];
function write(type, props = {}) {
  bytes.push(...uint(TYPE[type]));
  for (const [key, v] of Object.entries(props)) {
    const [id, encode] = PROPS[key];
    bytes.push(...uint(id), ...encode(v));
  }
  bytes.push(0);
}

/* ---------------- Artwork ---------------- */
const INK = 0xff1e2340;
// Roomy enough that the spinning hop never gets clipped
const WIDTH = 340;
const HEIGHT = 360;

// Index 0 is the artboard itself. parentId refers to a position in this list.
const nodes = [null];
const add = (type, props) => nodes.push([type, props]) - 1;
const node = (name, parentId, props = {}) => add('Node', { name, parentId, ...props });

// Shapes are collected back to front, then added in reverse: Rive draws the first one on top.
const shapes = [];
const shape = (parentId, x, y, geometry, paint) => shapes.push({ parentId, x, y, geometry, paint });

const ellipse = (w, h) => (p) => add('Ellipse', { parentId: p, pathWidth: w, pathHeight: h });
const rect = (w, h, r = 0) => (p) => add('Rectangle', { parentId: p, pathWidth: w, pathHeight: h, cornerRadius: r });
const poly = (points, closed = true) => (p) => {
  const path = add('PointsPath', { parentId: p, isClosed: closed ? 1 : 0 });
  for (const [vx, vy] of points) add('StraightVertex', { parentId: path, vx, vy });
};
/** An open curve through [x, y, inAngle, inLength, outAngle, outLength] points (angles in degrees). */
const curve = (points) => (p) => {
  const path = add('PointsPath', { parentId: p, isClosed: 0 });
  const rad = (d) => (d * Math.PI) / 180;
  for (const [vx, vy, ia, il, oa, ol] of points) {
    add('CubicDetachedVertex', { parentId: path, vx, vy, inRotation: rad(ia), inDistance: il, outRotation: rad(oa), outDistance: ol });
  }
};

// Skeleton: `hop` moves on tap, `bob` breathes, `eyes` blinks, `pupils` follow the cursor.
const shadow = node('shadow', 0, { x: 170, y: 338 });
const hop = node('hop', 0, { x: 170, y: 230 });
const bob = node('bob', hop);
const armL = node('armL', bob, { x: -46, y: 18 });
const armR = node('armR', bob, { x: 46, y: 18 });
const eyes = node('eyes', bob, { y: -38 });
const pupils = node('pupils', eyes);
const cap = node('cap', bob, { y: -112, opacity: 0 });

shape(shadow, 0, 0, ellipse(96, 14), { fill: 0x33000000 });

// Arms sit behind the body: a yellow core inside an ink edge, so they show on dark paper too
for (const [arm, side] of [[armL, -1], [armR, 1]]) {
  const bend = curve([[0, 0, 0, 0, 90 - side * 60, 18], [side * 28, 26, side < 0 ? -80 : -100, 16, 0, 0]]);
  shape(arm, 0, 0, bend, { stroke: INK, width: 11 });
  shape(arm, 0, 0, bend, { stroke: 0xfff0b020, width: 5 });
}

// Sharpened tip
shape(bob, 0, 0, poly([[-48, 46], [48, 46], [0, 104]]), { fill: 0xfff2c79a, stroke: INK });
shape(bob, 0, 0, poly([[-15, 86], [15, 86], [0, 104]]), { fill: INK, stroke: INK });

// Barrel, with a darker side so it reads as six-sided
shape(bob, 0, -19, rect(96, 134), { fill: 0xffffcd3c });
shape(bob, 32, -19, rect(32, 134), { fill: 0xfff0b020 });
shape(bob, 0, -19, rect(96, 134), { stroke: INK });

// Metal band and eraser
shape(bob, 0, -114, rect(96, 40, 18), { fill: 0xfff08a9b, stroke: INK });
shape(bob, 0, -92, rect(104, 24, 4), { fill: 0xffc4cbd9, stroke: INK });
shape(bob, 0, -92, rect(104, 6), { fill: 0xff8f99ad });

// Face
for (const x of [-20, 20]) shape(eyes, x, 0, ellipse(31, 35), { fill: 0xffffffff, stroke: INK });
for (const x of [-20, 20]) {
  shape(pupils, x, 0, ellipse(15, 17), { fill: INK });
  shape(pupils, x + 3, -4, ellipse(5, 5), { fill: 0xffffffff });
}
shape(bob, 0, -8, curve([[-13, 0, 0, 0, 55, 11], [13, 0, 125, 11, 0, 0]]), { stroke: INK, width: 4 });
for (const x of [-34, 34]) shape(bob, x, -12, ellipse(14, 9), { fill: 0x99f0788c });

// Nightcap
shape(cap, 0, 0, poly([[-44, -4], [-12, -48], [34, -46], [66, -16], [34, -28], [44, -4]]), { fill: 0xff6f7fe0, stroke: INK });
shape(cap, 0, -2, rect(100, 16, 8), { fill: 0xfff4f1ea, stroke: INK });
shape(cap, 68, -12, ellipse(20, 20), { fill: 0xfff4f1ea, stroke: INK });

for (const { parentId, x, y, geometry, paint } of shapes.reverse()) {
  const s = add('Shape', { parentId, x, y });
  geometry(s);
  // The first paint listed is drawn first, so the outline goes after the fill
  if (paint.fill !== undefined) add('SolidColor', { parentId: add('Fill', { parentId: s }), color: paint.fill });
  if (paint.stroke !== undefined) {
    const stroke = add('Stroke', { parentId: s, thickness: paint.width ?? 4, cap: 1, join: 1 });
    add('SolidColor', { parentId: stroke, color: paint.stroke });
  }
}

const easing = add('CubicEaseInterpolator', { x1: 0.42, y1: 0, x2: 0.58, y2: 1 });

/* ---------------- Animations ---------------- */
const FPS = 60;
const animations = [];
/** tracks: [objectIndex, property, [[frame, value], ...]] */
const animation = (name, duration, loop, tracks) => animations.push({ name, duration, loop, tracks }) - 1;

const ONCE = 0;
const LOOP = 1;
const still = (name, target, prop, value) => animation(name, 1, ONCE, [[target, prop, [[0, value]]]]);

const blink = [[0, 1], [150, 1], [155, 0.08], [160, 1], [240, 1]];
const idle = animation('idle', 240, LOOP, [
  [bob, 'y', [[0, 0], [60, -7], [120, 0], [180, -7], [240, 0]]],
  [bob, 'rotation', [[0, -0.035], [120, 0.035], [240, -0.035]]],
  [eyes, 'scaleY', blink],
  [shadow, 'scaleX', [[0, 1], [60, 0.9], [120, 1], [180, 0.9], [240, 1]]],
]);

const rest = animation('rest', 1, ONCE, [
  [hop, 'y', [[0, 230]]], [hop, 'rotation', [[0, 0]]], [hop, 'scaleX', [[0, 1]]], [hop, 'scaleY', [[0, 1]]],
  [armL, 'rotation', [[0, 0]]], [armR, 'rotation', [[0, 0]]],
]);
const jump = animation('jump', 55, ONCE, [
  [hop, 'y', [[0, 230], [8, 240], [24, 178], [40, 230], [46, 236], [55, 230]]],
  [hop, 'scaleX', [[0, 1], [8, 1.14], [16, 0.92], [40, 1], [46, 1.12], [55, 1]]],
  [hop, 'scaleY', [[0, 1], [8, 0.86], [16, 1.1], [40, 1], [46, 0.88], [55, 1]]],
  [hop, 'rotation', [[0, 0], [10, 0], [38, Math.PI * 2], [55, Math.PI * 2]]],
  [armL, 'rotation', [[0, 0], [20, 1.7], [30, 1.2], [40, 1.7], [55, 0]]],
  [armR, 'rotation', [[0, 0], [20, -1.7], [30, -1.2], [40, -1.7], [55, 0]]],
]);

const LOOK_X = 8;
const LOOK_Y = 9;
const lookLeft = still('lookLeft', pupils, 'x', -LOOK_X);
const lookRight = still('lookRight', pupils, 'x', LOOK_X);
const lookUp = still('lookUp', pupils, 'y', -LOOK_Y);
const lookDown = still('lookDown', pupils, 'y', LOOK_Y);

const day = still('day', cap, 'opacity', 0);
const night = still('night', cap, 'opacity', 1);

/* ---------------- Write the file ---------------- */
bytes.push(...Buffer.from('RIVE'), ...uint(7), ...uint(0), ...uint(0), 0);
write('Backboard');
write('Artboard', { name: 'Pencil', width: WIDTH, height: HEIGHT });
for (const [type, props] of nodes.slice(1)) write(type, props);

for (const { name, duration, loop, tracks } of animations) {
  write('LinearAnimation', { animationName: name, fps: FPS, duration, loop });
  for (const objectId of new Set(tracks.map((t) => t[0]))) {
    write('KeyedObject', { objectId });
    for (const [, prop, frames] of tracks.filter((t) => t[0] === objectId)) {
      write('KeyedProperty', { propertyKey: PROPS[prop][0] });
      for (const [frame, value] of frames) {
        write('KeyFrameDouble', { frame, interpolationType: 2, interpolatorId: easing, value });
      }
    }
  }
}

write('StateMachine', { animationName: 'Buddy' });
const INPUT = { lookX: 0, lookY: 1, tap: 2, night: 3 };
write('StateMachineNumber', { componentName: 'lookX', numberValue: 50 });
write('StateMachineNumber', { componentName: 'lookY', numberValue: 50 });
write('StateMachineTrigger', { componentName: 'tap' });
write('StateMachineBool', { componentName: 'night' });

// State indices within a layer: 0 entry, 1 any, 2 exit, then the layer's own states from 3.
const layer = (name, entryTo, states) => {
  write('StateMachineLayer', { componentName: name });
  write('EntryState');
  write('StateTransition', { stateToId: entryTo });
  write('AnyState');
  write('ExitState');
  states();
};
const state = (animationId) => write('AnimationState', { animationId });

layer('idle', 3, () => state(idle));

const EXIT_TIME_AS_PERCENT = 4 | 8;
layer('tap', 3, () => {
  state(rest); // 3
  write('StateTransition', { stateToId: 4 });
  write('TransitionTriggerCondition', { inputId: INPUT.tap });
  state(jump); // 4
  write('StateTransition', { stateToId: 3, flags: EXIT_TIME_AS_PERCENT, exitTime: 100 });
});

for (const [name, inputId, from, to] of [['lookX', INPUT.lookX, lookLeft, lookRight], ['lookY', INPUT.lookY, lookUp, lookDown]]) {
  layer(name, 3, () => {
    write('BlendState1DInput', { blendInputId: inputId });
    write('BlendAnimation1D', { blendAnimationId: from, blendValue: 0 });
    write('BlendAnimation1D', { blendAnimationId: to, blendValue: 100 });
  });
}

const IS_TRUE = 0;
const IS_FALSE = 1;
layer('night', 3, () => {
  state(day); // 3
  write('StateTransition', { stateToId: 4, mixDuration: 350 });
  write('TransitionBoolCondition', { inputId: INPUT.night, opValue: IS_TRUE });
  state(night); // 4
  write('StateTransition', { stateToId: 3, mixDuration: 350 });
  write('TransitionBoolCondition', { inputId: INPUT.night, opValue: IS_FALSE });
});

const out = new URL('../public/rive/pencil.riv', import.meta.url);
mkdirSync(new URL('.', out), { recursive: true });
writeFileSync(out, Buffer.from(bytes));
console.log(`pencil.riv: ${bytes.length} bytes, ${nodes.length - 1} objects, ${animations.length} animations`);
