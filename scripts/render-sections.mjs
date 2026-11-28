#!/usr/bin/env node
/**
 * Renders photoreal-ish 3D product shots of aluminium profiles by extruding their traced die sections.
 *   input : public/products/<slug>/section.svg   (from build_products.py, potrace of the die drawing)
 *   output: public/products/<slug>/render.webp   (1200x900, white background, finish-tinted metal)
 * Usage: node scripts/render-sections.mjs [slug-filter] [--finish=mill|black|gold|champagne|rosegold]
 * Uses the preinstalled Playwright Chromium (WebGL via SwiftShader) + three.js. No network needed.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // preinstalled global Playwright

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PRODUCTS = path.join(ROOT, "public/products");
const filter = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "";
const finishArg = (process.argv.find((a) => a.startsWith("--finish=")) ?? "--finish=mill").split("=")[1];
const FINISHES = {
  mill: { color: "#c8cdd3", roughness: 0.32 },
  black: { color: "#2a2b2e", roughness: 0.45 },
  gold: { color: "#d4af37", roughness: 0.3 },
  champagne: { color: "#cdb894", roughness: 0.34 },
  rosegold: { color: "#c48b7a", roughness: 0.32 },
};

const MIME = { ".js": "text/javascript", ".html": "text/html", ".svg": "image/svg+xml" };
const PAGE = `<!doctype html><html><body style="margin:0;background:#fff">
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
<script type="module">
import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
const W = 1200, H = 900;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

window.renderSection = (svgText, finish) => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#ffffff");
  scene.environment = envTex;
  const data = new SVGLoader().parse(svgText);
  let shapes = data.paths.flatMap((p) => SVGLoader.createShapes(p));
  // drop trace specks (dimension arrows / text that shared the section colour)
  const area = (sh) => Math.abs(THREE.ShapeUtils.area(sh.getPoints(12)));
  const maxA = Math.max(...shapes.map(area));
  shapes = shapes.filter((sh) => area(sh) > maxA * 0.03);
  // normalise: section width -> 1 unit
  const tmp = new THREE.ShapeGeometry(shapes); tmp.computeBoundingBox();
  const bb = tmp.boundingBox, size = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y);
  const depth = size * 1.9;
  const geo = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelThickness: size * 0.004, bevelSize: size * 0.003, bevelSegments: 2, curveSegments: 24 });
  geo.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -depth / 2);
  geo.scale(1 / size, -1 / size, 1 / size); // SVG y-down -> y-up
  geo.computeVertexNormals();
  const mat = new THREE.MeshPhysicalMaterial({ color: finish.color, metalness: 1, roughness: finish.roughness, clearcoat: 0.25, clearcoatRoughness: 0.35, envMapIntensity: 1.25, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true;
  mesh.rotation.y = 0.55; // end face (true die section) toward camera, length receding left
  scene.add(mesh);
  const box = new THREE.Box3().setFromObject(mesh);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.12 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = box.min.y - 0.002; floor.receiveShadow = true; scene.add(floor);
  const key = new THREE.DirectionalLight("#ffffff", 2.6); key.position.set(3, 5, 4); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
  scene.add(key, new THREE.HemisphereLight("#ffffff", "#d9dde2", 0.6));
  const cam = new THREE.PerspectiveCamera(28, W / H, 0.01, 100);
  const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
  const dist = Math.max(s.x, s.y * 1.35, s.z) * 1.75;
  cam.position.set(c.x + dist * 0.42, c.y + dist * 0.34, c.z + dist * 0.92); cam.lookAt(c);
  renderer.render(scene, cam);
  geo.dispose(); mat.dispose();
  return renderer.domElement.toDataURL("image/webp", 0.9);
};
window.ready = true;
</script></body></html>`;

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/") return res.writeHead(200, { "content-type": "text/html" }).end(PAGE);
  const f = path.join(ROOT, url);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": MIME[path.extname(f)] ?? "application/octet-stream" }).end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage();
page.on("pageerror", (e) => console.error("page error:", e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/`);
await page.waitForFunction(() => window.ready === true, null, { timeout: 30000 });

const slugs = fs.readdirSync(PRODUCTS).filter((d) => d.includes(filter) && fs.existsSync(path.join(PRODUCTS, d, "section.svg")));
let n = 0;
for (const slug of slugs) {
  const svg = fs.readFileSync(path.join(PRODUCTS, slug, "section.svg"), "utf8");
  const url = await page.evaluate(([s, f]) => window.renderSection(s, f), [svg, FINISHES[finishArg]]);
  const out = finishArg === "mill" ? "render.webp" : `render-${finishArg}.webp`;
  fs.writeFileSync(path.join(PRODUCTS, slug, out), Buffer.from(url.split(",")[1], "base64"));
  n++;
}
console.log(`rendered ${n} sections (${finishArg})`);
await browser.close();
server.close();
