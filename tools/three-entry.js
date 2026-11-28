// Nguồn để đóng gói vendor/three.min.js (classic script, gắn window.THREE).
// Tái tạo:  npm i -D three esbuild
//           npx esbuild tools/three-entry.js --bundle --minify --format=iife --global-name=THREE --outfile=vendor/three.min.js
export * from 'three';
export { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
export { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
export { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
export { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
export { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
