import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { tourProjects } from "../content";
import { OUTRO_AT, screenAt, type TourState } from "../tour-state";
import { createCarton } from "./carton";
import { createLaptop } from "./laptop";
import { loadProjectMedia, type ProjectMedia } from "./project-media";
import { loadCanvasFonts, loadStickerImages } from "./textures";

/** Distance in front of the camera at which the laptop hangs once it has left the box. */
const RIG_DISTANCE = 14.65;
const LAPTOP_IN_BOX = 0.55;
const SCALE_IN_BOX = 0.68;
/** How far the laptop rises out of the box, in world units. */
const CLIMB = 1.2;
const MAX_PIXEL_RATIO = 1.75;

export interface UnboxingScene {
  render: (seconds: number) => void;
  resize: () => void;
  setPointer: (x: number, y: number) => void;
  dispose: () => void;
}

const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

function disposeObject(root: THREE.Object3D) {
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    const materials: THREE.Material[] = Array.isArray(object.material)
      ? object.material
      : [object.material];
    for (const material of materials) {
      if ("map" in material && material.map instanceof THREE.Texture) material.map.dispose();
      material.dispose();
    }
  });
}

/** Uploads textures now rather than on first sight, which would stutter mid-scroll. */
function uploadTextures(renderer: THREE.WebGLRenderer, root: THREE.Object3D) {
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const { material } = object;
    if ("map" in material && material.map instanceof THREE.Texture) {
      renderer.initTexture(material.map);
    }
  });
}

function createSun() {
  const sun = new THREE.DirectionalLight("#fff3e2", 2.4);
  sun.position.set(-5, 11, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 });
  sun.shadow.radius = 7;
  sun.shadow.bias = -0.0006;
  return sun;
}

/** Builds the box and laptop into `host`. Project pictures follow once the hero is up. */
export async function createUnboxingScene(
  host: HTMLElement,
  state: TourState,
  { idleMotion }: { idleMotion: boolean },
): Promise<UnboxingScene> {
  const [stickerImages] = await Promise.all([loadStickerImages(), loadCanvasFonts()]);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.setAttribute("aria-hidden", "true");

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const sun = createSun();
  scene.add(new THREE.HemisphereLight("#ffffff", "#d9c0a4", 2.1), sun);

  const floorMaterial = new THREE.ShadowMaterial({ color: "#1a2570", depthWrite: false });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.renderOrder = -1;
  scene.add(floor);

  const carton = createCarton(stickerImages);
  scene.add(carton.group);

  // The rig follows the camera, so the laptop keeps its place on screen as the camera moves.
  const rig = new THREE.Group();
  scene.add(rig);
  const laptop = createLaptop(stickerImages, environment.texture);
  rig.add(laptop.group);

  let disposed = false;
  let media: ProjectMedia[] = [];
  loadProjectMedia()
    .then((loaded) => {
      const ordered = tourProjects.map((project) => loaded[project.id]);
      if (disposed) {
        ordered.forEach((item) => {
          item.screen.dispose();
          disposeObject(item.companion);
        });
        return;
      }
      for (const item of ordered) {
        item.companion.visible = false;
        rig.add(item.companion);
        renderer.initTexture(item.screen);
        uploadTextures(renderer, item.companion);
      }
      renderer.compile(scene, camera);
      media = ordered;
    })
    .catch((error: unknown) => console.warn("Project pictures failed to load", error));

  const pointer = { x: 0, y: 0 };
  const cameraStart = new THREE.Vector3();
  const cameraEnd = new THREE.Vector3();
  const target = new THREE.Vector3();
  const position = new THREE.Vector3();
  const aboveBox = new THREE.Vector3();
  const rotation = new THREE.Quaternion();
  const boxRotation = new THREE.Quaternion();
  const toCamera = new THREE.Quaternion();
  const euler = new THREE.Euler();

  const placeCamera = (portrait: boolean) => {
    cameraStart.set(0, 6.7, 13.6).multiplyScalar(portrait ? 1.72 : 1);
    cameraEnd.set(0, 9.6, 11.6).multiplyScalar(portrait ? 1.55 : 1);
    camera.position.lerpVectors(cameraStart, cameraEnd, state.camera);
    target.set(0, lerp(portrait ? 1.6 : 2.35, portrait ? 1.1 : 1.55, state.camera), 0);
    camera.lookAt(target);
    camera.updateMatrixWorld();

    rig.position
      .set(0, 0, -RIG_DISTANCE)
      .applyQuaternion(camera.quaternion)
      .add(camera.position);
    rig.quaternion.copy(camera.quaternion);
    rig.updateMatrixWorld();
  };

  const placeCarton = (seconds: number, idle: number) => {
    const settled = 1 - state.camera;
    const turn =
      -0.52 * settled +
      Math.sin(seconds * 0.7) * 0.025 * idle * settled +
      pointer.x * 0.1 * idle * (1 - state.camera * 0.7);
    carton.group.rotation.y = turn;
    carton.group.position.y = state.boxDrop * -13;
    carton.group.visible = state.boxDrop < 0.995;
    carton.setFlaps(state.flaps);
    // The shadow lets go of the ground well before the box is out of sight.
    floorMaterial.opacity = 0.24 * Math.max(0, 1 - state.boxDrop * 4);
    floor.visible = floorMaterial.opacity > 0;
    return turn;
  };

  const placeLaptop = (seconds: number, idle: number, portrait: boolean, boxTurn: number) => {
    position.set(
      portrait ? 0 : state.x,
      (portrait ? state.y * 0.75 + 0.45 * state.lidOpen : state.y) +
        Math.sin(seconds * 0.9) * 0.04 * idle,
      state.z,
    );
    rotation.setFromEuler(
      euler.set(
        state.rotateX - pointer.y * 0.05 * idle,
        state.rotateY * (portrait ? 0.6 : 1) + pointer.x * 0.1 * idle,
        state.rotateZ,
      ),
    );
    let scale = state.scale * (portrait ? 0.52 : 1.02);

    if (state.approach < 1) {
      // Until the approach, the laptop stays straight above the spot where it lay in the box,
      // at the same size and angle, and opens right there.
      rig.worldToLocal(aboveBox.set(0, LAPTOP_IN_BOX + state.lift * CLIMB, 0));
      position.lerpVectors(aboveBox, position, state.approach);
      toCamera.copy(camera.quaternion).invert();
      boxRotation.setFromEuler(euler.set(0, boxTurn, 0)).premultiply(toCamera);
      // Not slerpQuaternions(boxRotation, rotation, …) into `rotation`: that overwrites its own
      // target, so the laptop would keep its old angle and snap at the end.
      rotation.copy(boxRotation.slerp(rotation, state.approach));
      scale = lerp(SCALE_IN_BOX, scale, state.approach);
    }

    laptop.group.visible = state.flaps.front > 0.03;
    laptop.group.position.copy(position);
    laptop.group.quaternion.copy(rotation);
    laptop.group.scale.setScalar(scale);
    laptop.setLidOpen(state.lidOpen);
    laptop.setLidFace(state.time > OUTRO_AT - 0.2 ? "your-logo" : "git-push");
    if (media.length) laptop.setScreen(media[screenAt(state.time)].screen, state.screenOn);
  };

  const placeCompanions = (seconds: number, idle: number, portrait: boolean) => {
    media.forEach(({ companion, isPhone }, index) => {
      const { step } = state.companions[index];
      companion.visible = step > 0.01 && step < 1.99;
      if (!companion.visible) return;
      const entering = Math.max(0, 1 - step);
      const leaving = Math.max(0, step - 1);
      companion.position.set(
        (portrait ? 1.08 : 4.05) + entering * (portrait ? 0.5 : -1.4) + leaving * 2,
        -0.75 - entering * 4.4 - leaving * 5 + Math.sin(seconds * 1.2 + index) * 0.05 * idle,
        portrait ? 1.7 : 2.1,
      );
      companion.rotation.set(
        0,
        -0.34 + pointer.x * 0.2 * idle,
        entering * -0.6 - 0.06 + leaving * 0.5,
      );
      companion.scale.setScalar(portrait ? 0.6 : isPhone ? 1 : 1.02);
    });
  };

  const resize = () => {
    const { clientWidth, clientHeight } = host;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
  };

  const render = (seconds: number) => {
    const portrait = host.clientWidth < host.clientHeight;
    const idle = idleMotion ? 1 : 0;
    placeCamera(portrait);
    const boxTurn = placeCarton(seconds, idle);
    placeLaptop(seconds, idle, portrait, boxTurn);
    placeCompanions(seconds, idle, portrait);
    renderer.render(scene, camera);
  };

  const dispose = () => {
    disposed = true;
    media.forEach((item) => item.screen.dispose());
    laptop.dispose();
    disposeObject(scene);
    environment.dispose();
    sun.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };

  resize();
  // Draw everything once, unseen, so shaders and textures are ready before the first scroll.
  placeCamera(host.clientWidth < host.clientHeight);
  laptop.spareTextures.forEach((texture) => renderer.initTexture(texture));
  renderer.render(scene, camera);
  render(0);
  host.append(renderer.domElement);

  return {
    render,
    resize,
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    dispose,
  };
}
