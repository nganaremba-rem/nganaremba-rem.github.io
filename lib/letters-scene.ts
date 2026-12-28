import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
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

const COLORS = {
  light: { base: "#1b1d20", accent: "#ef4a24" },
  dark: { base: "#e9e8e3", accent: "#ff5a35" },
};

/** Resting pose of each letter: offsets are in em, angles in radians. */
const POSES = [
  { y: 0.02, z: 0, rx: 0.1, ry: -0.42, rz: 0.05 },
  { y: -0.05, z: 0.22, rx: -0.12, ry: 0.3, rz: -0.09 },
  { y: 0.04, z: -0.05, rx: 0.12, ry: -0.24, rz: 0.04 },
];

const DEPTH = 0.26;
const TRACKING = 0.05;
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
    bevelThickness: 0.035,
    bevelSize: 0.022,
    bevelOffset: -0.012,
    bevelSegments: 7,
  });
  geometry.computeBoundingBox();
  return geometry;
}

export function createLettersScene(canvas: HTMLCanvasElement) {
  const host = canvas.parentElement!;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = ACESFilmicToneMapping;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.03);
  scene.environment = environment.texture;
  room.dispose();
  pmrem.dispose();

  const key = new DirectionalLight("#ffffff", 2.2);
  key.position.set(-3, 5, 6);
  scene.add(key);

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.z = CAMERA_Z;

  const word = new Group();
  scene.add(word);

  const base = new MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.18 });
  const accent = base.clone();

  let pen = 0;
  const letters = glyphs.map((glyph, i) => {
    const geometry = buildGeometry(glyph.path);
    const box = geometry.boundingBox!;
    const width = box.max.x - box.min.x;
    const middle = (box.max.y + box.min.y) / 2;
    geometry.translate(-(box.min.x + width / 2), -middle, -DEPTH / 2);

    const mesh = new Mesh(geometry, i === 1 ? accent : base);
    const x = pen + width / 2;
    pen += width + TRACKING;
    word.add(mesh);
    return { mesh, x, middle, pose: POSES[i], spin: 0, spinSpeed: 0, tiltX: 0, tiltY: 0, vx: 0, vy: 0 };
  });
  const wordWidth = pen - TRACKING;
  for (const l of letters) l.x -= wordWidth / 2;

  function applyTheme() {
    const theme = document.documentElement.dataset.theme === "dark" ? COLORS.dark : COLORS.light;
    base.color = new Color(theme.base);
    accent.color = new Color(theme.accent);
  }

  function layout() {
    const { clientWidth: w, clientHeight: h } = host;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    const viewHeight = 2 * CAMERA_Z * Math.tan((FOV * Math.PI) / 360);
    const viewWidth = viewHeight * camera.aspect;
    const wide = w > 860;
    word.scale.setScalar(Math.min((viewWidth * (wide ? 0.42 : 0.78)) / wordWidth, viewHeight * (wide ? 0.72 : 0.42)));
    word.position.set(wide ? viewWidth * 0.235 : 0, wide ? viewHeight * 0.02 : -viewHeight * 0.27, 0);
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
      const targetY = pointerInside ? pointer.x * 0.55 : 0;
      const targetX = pointerInside ? -pointer.y * 0.4 : 0;
      const stiffness = 38 - i * 7;
      l.vx += ((targetX - l.tiltX) * stiffness - l.vx * 7) * dt;
      l.vy += ((targetY - l.tiltY) * stiffness - l.vy * 7) * dt;
      l.tiltX += l.vx * dt;
      l.tiltY += l.vy * dt;

      // A click spins the letter, which then settles on its nearest full turn.
      const rest = Math.round(l.spin / (Math.PI * 2)) * Math.PI * 2;
      l.spinSpeed += ((rest - l.spin) * 7 - l.spinSpeed * 1.7) * dt;
      l.spin += l.spinSpeed * dt;

      const float = Math.sin(t * 0.9 + i * 1.7);
      const side = i - 1;
      l.mesh.position.set(
        l.x + side * scrolled * 0.45,
        l.middle - 0.36 + l.pose.y + float * 0.022 + scrolled * (0.25 + i * 0.28),
        l.pose.z + scrolled * side * 0.5,
      );
      l.mesh.rotation.set(
        l.pose.rx + l.tiltX + scrolled * 0.9,
        l.pose.ry + l.tiltY + l.spin + float * 0.04 + scrolled * side * 1.1,
        l.pose.rz - scrolled * side * 0.35,
      );
    });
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
    base.dispose();
    accent.dispose();
    environment.dispose();
    renderer.dispose();
  };
}
