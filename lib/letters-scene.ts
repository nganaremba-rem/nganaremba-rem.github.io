import {
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  Scene,
  ShapePath,
  Vector2,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import glyphs from "@/lib/letters.json";

/** Fronts match the text so the word stays readable; each depth takes an accent. */
const SIDES = ["--cyan", "--violet", "--green"];

/** The word is turned slightly, as one piece, so its sides show. */
const TURN = { x: 0.05, y: -0.36 };

const DEPTH = 0.24;
const TRACKING = 0.035;
const CAMERA_Z = 6;
const FOV = 32;

function buildGeometry(path: (string | number)[][]) {
  const outline = new ShapePath();
  for (const [op, ...n] of path as [string, ...number[]][]) {
    if (op === "M") outline.moveTo(n[0], n[1]);
    else if (op === "L") outline.lineTo(n[0], n[1]);
    else if (op === "Q") outline.quadraticCurveTo(n[0], n[1], n[2], n[3]);
    else outline.bezierCurveTo(n[0], n[1], n[2], n[3], n[4], n[5]);
  }
  const geometry = new ExtrudeGeometry(outline.toShapes(), {
    depth: DEPTH,
    curveSegments: 20,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelOffset: -0.006,
    bevelSegments: 3,
  });
  geometry.computeBoundingBox();
  return geometry;
}

export function createLettersScene(canvas: HTMLCanvasElement) {
  const host = canvas.parentElement!;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.03);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.5;
  room.dispose();
  pmrem.dispose();

  const key = new DirectionalLight("#ffffff", 1.3);
  key.position.set(4, 5, 5);
  scene.add(key);

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.z = CAMERA_Z;

  const word = new Group();
  scene.add(word);

  // Fronts ignore the lighting, so they are always the exact text colour.
  const front = new MeshBasicMaterial();
  const sides = SIDES.map(() => new MeshStandardMaterial({ roughness: 0.55 }));

  let pen = 0;
  const letters = glyphs.map((glyph, i) => {
    const geometry = buildGeometry(glyph.path);
    const box = geometry.boundingBox!;
    const width = box.max.x - box.min.x;
    const middle = (box.max.y + box.min.y) / 2;
    geometry.translate(-(box.min.x + width / 2), -middle, -DEPTH / 2);

    const mesh = new Mesh(geometry, [front, sides[i]]);
    const x = pen + width / 2;
    pen += width + TRACKING;
    word.add(mesh);
    return { mesh, x, middle, spin: 0, spinSpeed: 0, tiltX: 0, tiltY: 0, vx: 0, vy: 0 };
  });
  const wordWidth = pen - TRACKING;
  for (const l of letters) l.x -= wordWidth / 2;

  function applyTheme() {
    const read = (name: string) => {
      canvas.style.color = `var(${name})`;
      return new Color(getComputedStyle(canvas).color);
    };
    front.color = read("--ink");
    sides.forEach((side, i) => (side.color = read(SIDES[i])));
    canvas.style.color = "";
  }

  let restY = 0;

  function layout() {
    const { clientWidth: w, clientHeight: h } = host;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    const viewHeight = 2 * CAMERA_Z * Math.tan((FOV * Math.PI) / 360);
    const viewWidth = viewHeight * camera.aspect;
    const wide = w > 860;
    word.scale.setScalar(Math.min((viewWidth * (wide ? 0.39 : 0.78)) / wordWidth, viewHeight * (wide ? 0.72 : 0.42)));
    restY = wide ? viewHeight * 0.02 : -viewHeight * 0.27;
    word.position.set(wide ? viewWidth * 0.212 : 0, restY, 0);
  }

  const pointer = new Vector2(0, 0);
  let pointerInside = false;
  const raycaster = new Raycaster();

  function readPointer(event: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
  }

  function letterUnderPointer() {
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(word.children)[0];
    return letters.find((l) => l.mesh === hit?.object);
  }

  function onMove(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    readPointer(event);
    pointerInside = true;
  }
  function onLeave() {
    pointerInside = false;
  }
  function onClick(event: PointerEvent) {
    if ((event.target as Element).closest("a, button")) return;
    readPointer(event);
    const letter = letterUnderPointer();
    if (letter) letter.spinSpeed += pointer.x < 0 ? -9 : 9;
  }

  let frame = 0;
  let last = 0;
  let visible = true;

  function render(now: number) {
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    const t = still ? 0 : now / 1000;
    const scrolled = still ? 0 : Math.min(1, Math.max(0, window.scrollY / host.clientHeight));

    letters.forEach((l, i) => {
      // A damped spring pulls each letter towards the pointer and back.
      const targetY = pointerInside ? pointer.x * 0.16 : 0;
      const targetX = pointerInside ? -pointer.y * 0.12 : 0;
      const stiffness = 38 - i * 7;
      l.vx += ((targetX - l.tiltX) * stiffness - l.vx * 7) * dt;
      l.vy += ((targetY - l.tiltY) * stiffness - l.vy * 7) * dt;
      l.tiltX += l.vx * dt;
      l.tiltY += l.vy * dt;

      // A click spins the letter, which then settles on its nearest full turn.
      const rest = Math.round(l.spin / (Math.PI * 2)) * Math.PI * 2;
      l.spinSpeed += ((rest - l.spin) * 7 - l.spinSpeed * 1.7) * dt;
      l.spin += l.spinSpeed * dt;

      const float = Math.sin(t * 0.9 + i * 1.1);
      l.mesh.position.set(l.x, l.middle - 0.36 + float * 0.014, 0);
      l.mesh.rotation.set(l.tiltX, l.tiltY + l.spin, 0);
    });

    // Scrolling turns the word to face the reader while it drifts up.
    word.rotation.set(TURN.x * (1 - scrolled), TURN.y * (1 - scrolled), 0);
    word.position.y = restY + scrolled * 0.35;
    renderer.render(scene, camera);
  }

  function loop(now: number) {
    render(now);
    frame = requestAnimationFrame(loop);
  }
  function update() {
    cancelAnimationFrame(frame);
    if (still) render(performance.now());
    else if (visible && !document.hidden) frame = requestAnimationFrame(loop);
  }

  const resize = new ResizeObserver(() => {
    layout();
    render(performance.now());
  });
  const onScreen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  const themeChange = new MutationObserver(() => {
    applyTheme();
    render(performance.now());
  });

  applyTheme();
  layout();
  update();
  resize.observe(host);
  onScreen.observe(host);
  themeChange.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  document.addEventListener("visibilitychange", update);
  if (!still) {
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("click", onClick as EventListener);
  }

  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    onScreen.disconnect();
    themeChange.disconnect();
    document.removeEventListener("visibilitychange", update);
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerleave", onLeave);
    host.removeEventListener("click", onClick as EventListener);
    for (const l of letters) l.mesh.geometry.dispose();
    front.dispose();
    for (const side of sides) side.dispose();
    environment.dispose();
    renderer.dispose();
  };
}
