import * as T from "three";
import { createWorld, groundHeight } from "./world";

export function mountGame(world: HTMLElement, onProgress: (count: number) => void, onHint: (hint: string) => void) {
  const { player, beacons, movePlayer, nearbyBeacon } = createWorld();
  const events = new AbortController();
  const { signal } = events;
  const scene = new T.Scene();
  scene.background = new T.Color(0xb4c7b7);
  scene.fog = new T.FogExp2(0xb4c7b7, 0.022);

  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  world.append(renderer.domElement);
  const canvas = renderer.domElement;
  const camera = new T.PerspectiveCamera(54, 1, 0.1, 180);
  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  }
  window.addEventListener("resize", resize, { signal });
  resize();

  scene.add(new T.HemisphereLight(0xffecd3, 0x53644b, 2.1));
  const sun = new T.DirectionalLight(0xffd09a, 2.3);
  sun.position.set(-20, 25, -35);
  scene.add(sun);

  const terrain = new T.PlaneGeometry(135, 135, 130, 130).rotateX(-Math.PI / 2);
  const vertices = terrain.attributes.position;
  const colors: number[] = [];
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const z = vertices.getZ(i);
    vertices.setY(i, groundHeight(x, z));
    const path = Math.abs(x - 2 * Math.sin(z * 0.24)) < 2.1;
    const color = new T.Color(path ? 0xa68b63 : 0x657d48);
    color.multiplyScalar(0.93 + 0.07 * Math.sin(x * 2 + z * 3));
    colors.push(color.r, color.g, color.b);
  }
  terrain.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  terrain.computeVertexNormals();
  scene.add(new T.Mesh(terrain, new T.MeshStandardMaterial({ vertexColors: true })));

  function mesh(parent: T.Object3D, shape: T.BufferGeometry, color: number, x: number, y: number, z: number) {
    const object = new T.Mesh(shape, new T.MeshStandardMaterial({ color, flatShading: true }));
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }

  let seed = 956;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const trunk = new T.CylinderGeometry(0.17, 0.3, 3, 6);
  const needles = new T.ConeGeometry(1.45, 2.9, 6);
  const rock = new T.DodecahedronGeometry(1);
  for (let i = 0; i < 230; i++) {
    const x = (random() - 0.5) * 108;
    const z = (random() - 0.5) * 108;
    if (Math.abs(x - 2 * Math.sin(z * 0.24)) < 4 ||
      beacons.some(b => Math.hypot(x - b.x, z - b.z) < 5)) continue;
    const tree = new T.Group();
    tree.position.set(x, groundHeight(x, z), z);
    tree.scale.setScalar(0.65 + random() * 0.95);
    scene.add(tree);
    mesh(tree, trunk, 0x694b37, 0, 1.3, 0);
    mesh(tree, needles, 0x315840, 0, 2.45, 0);
    mesh(tree, needles, 0x416a4c, 0, 3.62, 0).scale.setScalar(0.8);
  }
  for (let i = 0; i < 25; i++) {
    const x = (random() - 0.5) * 155;
    const z = -54 - random() * 45;
    mesh(scene, rock, 0x60726b, x, -2, z).scale.set(6 + random() * 10, 6 + random() * 18, 9);
  }

  const avatar = new T.Group();
  scene.add(avatar);
  mesh(avatar, new T.CylinderGeometry(0.32, 0.46, 0.78, 7), 0x205661, 0, 0.97, 0);
  mesh(avatar, new T.IcosahedronGeometry(0.29), 0xc9976d, 0, 1.57, 0);
  mesh(avatar, new T.ConeGeometry(0.36, 0.5, 7), 0x264455, 0, 1.78, 0);
  const cape = mesh(avatar, new T.BoxGeometry(0.64, 0.91, 0.1), 0x7a3338, 0, 0.96, -0.33);
  cape.rotation.x = 0.2;
  const legs = [-0.19, 0.19].map(x =>
    mesh(avatar, new T.BoxGeometry(0.24, 0.62, 0.28), 0x393133, x, 0.35, 0));

  const crystals = beacons.map(beacon => {
    const y = groundHeight(beacon.x, beacon.z);
    mesh(scene, new T.CylinderGeometry(0.8, 1.05, 0.35, 8), 0x656b62, beacon.x, y + 0.12, beacon.z);
    mesh(scene, new T.CylinderGeometry(0.4, 0.56, 1.05, 6), 0x858d77, beacon.x, y + 0.75, beacon.z);
    return mesh(scene, new T.OctahedronGeometry(0.55), 0x83d9d5, beacon.x, y + 1.88, beacon.z);
  });

  const keys = new Set<string>();
  let yaw = 0.18;
  let pitch = 0.35;
  let distance = 7.4;
  const controlKeys = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ShiftLeft", "ShiftRight", "KeyE"]);
  window.addEventListener("keydown", event => {
    if (!controlKeys.has(event.code)) return;
    event.preventDefault();
    keys.add(event.code);
    if (event.code !== "KeyE" || event.repeat) return;
    const beacon = nearbyBeacon();
    if (!beacon) return;
    beacon.lit = true;
    onProgress(beacons.filter(item => item.lit).length);
  }, { signal });
  window.addEventListener("keyup", event => keys.delete(event.code), { signal });
  window.addEventListener("blur", () => keys.clear(), { signal });
  canvas.addEventListener("contextmenu", event => event.preventDefault(), { signal });
  canvas.addEventListener("pointerdown", event => {
    if (event.button === 2) canvas.setPointerCapture(event.pointerId);
  }, { signal });
  canvas.addEventListener("pointermove", event => {
    if (!(event.buttons & 2) || !canvas.hasPointerCapture(event.pointerId)) return;
    yaw -= event.movementX * 0.006;
    pitch = T.MathUtils.clamp(pitch + event.movementY * 0.005, 0.22, 1.23);
  }, { signal });
  canvas.addEventListener("wheel", event => {
    event.preventDefault();
    distance = T.MathUtils.clamp(distance + Math.sign(event.deltaY) * 0.55, 3, 15);
  }, { passive: false, signal });

  let previous: number | undefined;
  let stride = 0;
  let previousHint = "";
  renderer.setAnimationLoop(time => {
    const dt = Math.min((time - (previous ?? time)) / 1000, 0.05);
    previous = time;
    const forward = Number(keys.has("KeyW")) - Number(keys.has("KeyS"));
    const right = Number(keys.has("KeyD")) - Number(keys.has("KeyA"));
    const speed = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 8 : 4.5;
    movePlayer(right * Math.cos(yaw) - forward * Math.sin(yaw),
      -right * Math.sin(yaw) - forward * Math.cos(yaw), speed * dt);
    avatar.position.set(player.x, groundHeight(player.x, player.z), player.z);
    avatar.rotation.y = player.heading;
    stride = forward || right ? stride + dt * speed * 2 : 0;
    legs.forEach((leg, index) => { leg.rotation.x = Math.sin(stride) * (index ? 0.55 : -0.55); });

    const offset = distance * Math.cos(pitch);
    const x = player.x + Math.sin(yaw) * offset;
    const z = player.z + Math.cos(yaw) * offset;
    camera.position.set(x, Math.max(groundHeight(x, z) + 0.5,
      avatar.position.y + 1.3 + Math.sin(pitch) * distance), z);
    camera.lookAt(player.x, avatar.position.y + 1.4, player.z);

    for (const [index, crystal] of crystals.entries()) {
      const beacon = beacons[index];
      crystal.rotation.y = time * 0.001;
      crystal.position.y = groundHeight(beacon.x, beacon.z) + 1.88 + Math.sin(time * 0.003 + index) * 0.12;
      crystal.material.emissive.setHex(beacon.lit ? 0xffab36 : 0x23615c);
    }
    const nearby = nearbyBeacon();
    const hint = nearby ? `按 E 点亮${nearby.name}` : "";
    if (hint !== previousHint) {
      previousHint = hint;
      onHint(hint);
    }
    renderer.render(scene, camera);
  });

  return () => {
    events.abort();
    renderer.setAnimationLoop(null);
    const geometries = new Set<T.BufferGeometry>();
    const materials = new Set<T.Material>();
    scene.traverse(object => {
      if (!(object instanceof T.Mesh)) return;
      geometries.add(object.geometry);
      materials.add(object.material);
    });
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    renderer.dispose();
    canvas.remove();
  };
}
