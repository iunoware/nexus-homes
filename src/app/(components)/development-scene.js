import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Sky } from "three/addons/objects/Sky.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const assets = "/images/development/";
// Keep the original frame numbers and alternating reveal directions.
const stages = [
  ["landscape", "plots", "roads", "entrance"],
  ["details"],
  ["north-villas", "apartment"],
  ["commercial", "central-villas"],
  ["park", "south-villas"],
  ["vehicles"],
];
const phases = [
  [0, 0],
  [0, 0], // Street fixtures load just after the roads, including on mobile.
  [68, 87],
  [89, 109],
  [111, 132],
  [153, 169],
];

// Separate opening arrival segment prepended before untouched frame 1.
// Aligns straight along the east (+X) corridor facing "12 | Arrival canopy | NEXUS HOMES" (96.41, 7.28, 3.48).
export const INTRO_SCROLL_SHARE = 0.12;
const ARCH_SIGN_TARGET = [96.41, 7.28, 3.48];

async function request(name, signal) {
  const response = await fetch(assets + name, { signal, cache: "force-cache" });
  if (!response.ok) throw new Error(`Cannot load ${name}: ${response.status}`);
  return response;
}

export const LIGHTING_PRESETS = {
  morning: {
    sunlight: 5.3,
    elevation: 32,
    sky: 1.4,
    fog: 0.00125,
    exposure: 0.94,
    wind: 0.22,
    warmth: 0.08,
    sunColor: 0xfffaf2,
    fogColor: 0xd7e3ec,
    hemiSky: 0xdcecff,
    hemiGround: 0xc8bfae,
    hemiIntensity: 1.02,
    skyTint: [0.96, 1.0, 1.06],
    skyGain: 0.56,
    envIntensity: 0.16,
    showSunDisc: 1,
    cloudCoverage: 0.21,
    cloudDensity: 0.32,
    cloudElevation: 0.58,
    cloudSpeed: 0.000016,
    night: 0,
    lampIntensity: 0,
  },
  evening: {
    sunlight: 5.35,
    elevation: 13,
    sky: 2.9,
    fog: 0.00165,
    exposure: 0.93,
    wind: 0.24,
    warmth: 0.32,
    sunColor: 0xffe9cf,
    fogColor: 0xcbd3dc,
    hemiSky: 0xaec4e2,
    hemiGround: 0x9aa09a,
    hemiIntensity: 0.85,
    skyTint: [1.0, 0.97, 0.98],
    skyGain: 0.49,
    envIntensity: 0.15,
    showSunDisc: 1,
    cloudCoverage: 0.38,
    cloudDensity: 0.4,
    cloudElevation: 0.46,
    cloudSpeed: 0.00002,
    night: 0.06,
    lampIntensity: 0.26,
  },
  night: {
    sunlight: 1.45,
    elevation: 36,
    sky: 1.85,
    fog: 0.002,
    exposure: 0.96,
    wind: 0.14,
    warmth: 0,
    sunColor: 0xc4d8f2,
    fogColor: 0x1a2c47,
    hemiSky: 0x4b6b9e,
    hemiGround: 0x263244,
    hemiIntensity: 0.95,
    skyTint: [0.095, 0.145, 0.285],
    skyGain: 0.48,
    envIntensity: 0.11,
    showSunDisc: 0,
    cloudCoverage: 0.24,
    cloudDensity: 0.26,
    cloudElevation: 0.54,
    cloudSpeed: 0.00001,
    night: 1,
    lampIntensity: 1,
  },
};

function resolvePreset(raw) {
  return { ...LIGHTING_PRESETS.morning, ...raw };
}

function createRadialGlowTexture(inner, mid, edge, core = 0) {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(core, inner);
  grad.addColorStop(0.35, mid);
  grad.addColorStop(1, edge);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

export async function createFlight(canvas, settings, signal, annotations) {
  const active = resolvePreset(settings);
  const fromState = resolvePreset(settings);
  const toState = resolvePreset(settings);
  let transitionStart = 0;
  const transitionMs = 1350;
  let transitioning = false;
  let needsReflections = false;

  const response = await request("flight.json", signal);
  const flight = await response.json();
  const mobile = canvas.clientWidth <= 700;
  signal.throwIfAborted();
  const gpu = new T.WebGLRenderer({
    canvas,
    antialias: !mobile,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(46, 1, 0.27, 2400);
  const sun = new T.DirectionalLight();
  const hemi = new T.HemisphereLight(
    active.hemiSky,
    active.hemiGround,
    active.hemiIntensity,
  );
  const sky = new Sky();
  sky.scale.setScalar(2200);
  const skyTintUniform = {
    value: new T.Vector3(...active.skyTint),
  };
  const skyGainUniform = { value: active.skyGain };
  sky.material.uniforms.uSkyTint = skyTintUniform;
  sky.material.uniforms.uSkyGain = skyGainUniform;
  sky.material.fragmentShader =
    "uniform vec3 uSkyTint;\nuniform float uSkyGain;\n" +
    sky.material.fragmentShader.replace(
      "#include <tonemapping_fragment>",
      "gl_FragColor.rgb *= uSkyTint * uSkyGain;\n#include <tonemapping_fragment>",
    );
  scene.add(sky, sun, hemi);
  scene.fog = new T.FogExp2(active.fogColor, active.fog);
  gpu.toneMapping = T.ACESFilmicToneMapping;
  gpu.shadowMap.enabled = true;
  gpu.shadowMap.type = T.PCFShadowMap;
  gpu.shadowMap.autoUpdate = false;
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(mobile ? 1024 : 2048);
  Object.assign(sun.shadow.camera, {
    left: -124,
    right: 124,
    top: 88,
    bottom: -88,
    near: 85,
    far: 405,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.00018;
  const pmrem = new T.PMREMGenerator(gpu);
  let reflection;
  const skyScene = new T.Scene();

  const warmGlassColor = new T.Color(0xffc978);
  const buildingGlass = [];
  const lampGlows = [];
  let lampPools;
  const lampGlowTex = createRadialGlowTexture(
    "rgba(255,250,226,1)",
    "rgba(255,220,165,0.16)",
    "rgba(255,208,145,0)",
    0.09,
  );
  const lampPoolTex = createRadialGlowTexture(
    "rgba(255,214,142,0.55)",
    "rgba(255,186,98,0.18)",
    "rgba(255,160,60,0)",
  );
  const lampGlowMat = new T.SpriteMaterial({
    map: lampGlowTex,
    toneMapped: false,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const lampPoolMat = new T.MeshBasicMaterial({
    map: lampPoolTex,
    color: 0xffdda8,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const lampPoolGeo = new T.PlaneGeometry(12, 12);
  lampPoolGeo.rotateX(-Math.PI / 2);

  // Subtle unshadowed warm-white area pools illuminating actual roads, facades, and entrance arch
  const streetPointLights = [
    { pos: [0, 12, 56], distance: 78, strength: 38 }, // South avenue & villas
    { pos: [0, 8, 4], distance: 76, strength: 22 }, // Central crossroads & park
    { pos: [-48, 9, -18], distance: 78, strength: 24 }, // Apartment district
    { pos: [52, 13, -4], distance: 76, strength: 38 }, // Commercial plaza & east road
    { pos: [102.5, 9.2, 3.5], distance: 42, strength: 26 }, // Entrance arch & Nexus Homes sign
  ].map(({ pos, distance, strength }) => {
    const light = new T.PointLight(0xffdfb0, 0, distance, 1.5);
    light.position.set(pos[0], pos[1], pos[2]);
    light.castShadow = false;
    light.userData.strength = strength;
    scene.add(light);
    return light;
  });

  // Subtle landscape uplight pools near key park & avenue greenery
  const landscapePoolGeo = new T.PlaneGeometry(10, 10);
  landscapePoolGeo.rotateX(-Math.PI / 2);
  const landscapePoolMat = new T.MeshBasicMaterial({
    map: lampPoolTex,
    color: 0xffe4be,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const landscapePools = [
    [-12, 0.25, 2],
    [14, 0.25, 6],
    [4, 0.25, 42],
    [-38, 0.25, -18],
    [42, 0.25, -18],
    [92, 0.25, 3.5],
  ].map(([x, y, z]) => {
    const mesh = new T.Mesh(landscapePoolGeo, landscapePoolMat);
    mesh.position.set(x, y, z);
    mesh.visible = false;
    scene.add(mesh);
    return mesh;
  });

  const breeze = { value: 0 },
    clock = { value: 0 },
    screen = { value: new T.Matrix4() };
  let dirty = true;
  let level = mobile ? 1 : 0;
  const cTmpA = new T.Color();
  const cTmpB = new T.Color();

  function applyAtmosphere() {
    const a = T.MathUtils.degToRad(active.elevation);
    const dir = new T.Vector3(
      -0.8 * Math.cos(a),
      Math.sin(a),
      0.6 * Math.cos(a),
    ).normalize();
    sun.position.copy(dir).multiplyScalar(245);
    sun.intensity = active.sunlight;
    if (active.night > 0.5) {
      sun.color.set(active.sunColor);
    } else {
      cTmpA.set(0xffffff).lerp(new T.Color(0xffd2a0), active.warmth);
      cTmpB.set(active.sunColor);
      sun.color.copy(cTmpB).lerp(cTmpA, 0.35);
    }
    hemi.color.set(active.hemiSky);
    hemi.groundColor.set(active.hemiGround);
    hemi.intensity = active.hemiIntensity;

    const u = sky.material.uniforms;
    u.rayleigh.value = 1.9;
    u.mieCoefficient.value = 0.002 * active.sky;
    u.mieDirectionalG.value = active.elevation < 18 ? 0.84 : 0.8;
    u.showSunDisc.value = active.showSunDisc;
    u.sunPosition.value.copy(dir);

    // Scale clouds and mist conservatively for adaptive quality tiers
    const cloudDetail = level === 0 ? 1 : level === 1 ? 0.72 : 0.42;
    const fogScale = level === 2 ? 0.85 : 1;
    u.cloudCoverage.value = active.cloudCoverage * (level === 2 ? 0.65 : 1);
    u.cloudDensity.value = active.cloudDensity * cloudDetail;
    u.cloudElevation.value = active.cloudElevation;
    u.cloudSpeed.value = level === 2 ? 0 : active.cloudSpeed;

    skyTintUniform.value.set(
      active.skyTint[0],
      active.skyTint[1],
      active.skyTint[2],
    );
    skyGainUniform.value = active.skyGain;

    scene.fog.color.set(active.fogColor);
    scene.fog.density = active.fog * fogScale;
    gpu.toneMappingExposure = active.exposure;
    breeze.value = active.wind;
    scene.environmentIntensity = active.envIntensity;

    // Warm building window illumination and realistic street/landscape lighting
    const night = active.night;
    const lamps = active.lampIntensity;
    for (const mat of buildingGlass) {
      mat.emissive.copy(warmGlassColor);
      mat.emissiveIntensity = night * 0.85;
    }
    const showLamps = lamps > 0.02;
    lampGlowMat.opacity = lamps;
    lampPoolMat.opacity = lamps * 0.56;
    landscapePoolMat.opacity = lamps * 0.16;
    for (const sprite of lampGlows) sprite.visible = showLamps;
    if (lampPools) lampPools.visible = showLamps;
    for (const pool of landscapePools) pool.visible = showLamps;

    // All five unshadowed lights are already in the shader at every quality level.
    for (const light of streetPointLights) {
      light.intensity = lamps * light.userData.strength;
    }

    gpu.shadowMap.needsUpdate = true;
    dirty = true;
  }

  function climate() {
    applyAtmosphere();
  }

  function reflections() {
    reflection?.dispose();
    skyScene.add(sky);
    reflection = pmrem.fromScene(skyScene, 0.04, 0.1, 2600, { size: 128 });
    scene.add(sky);
    scene.environment = reflection.texture;
    scene.environmentIntensity = active.envIntensity;
    dirty = true;
  }
  const viewport = new T.Vector2();
  let ratio = Math.min(devicePixelRatio, mobile ? 1.25 : 1.75);
  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    viewport.set(clientWidth, clientHeight);
    camera.aspect = clientWidth / clientHeight;
    camera.fov = T.MathUtils.radToDeg(
      2 * Math.atan(0.421875 * Math.max(1, Math.min(1.8, 1.6 / camera.aspect))),
    );
    camera.updateProjectionMatrix();
    gpu.setPixelRatio(ratio);
    gpu.setSize(clientWidth, clientHeight, false);
    gpu.shadowMap.needsUpdate = dirty = true;
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  const materials = new Map();
  function finish(mat) {
    const key = mat.name;
    if (materials.has(key)) {
      const shared = materials.get(key);
      if (mat.map && mat.map !== shared.map) {
        mat.map.image?.close?.();
        mat.map.dispose();
      }
      return shared;
    }
    if (mat.map)
      mat.map.anisotropy = Math.min(4, gpu.capabilities.getMaxAnisotropy());
    // Preserve the GLBs' vertex colours and balance each surface in linear light.
    if (key === "stone") {
      mat.color.setScalar(0.8);
      mat.roughness = 0.86;
    } else if (key === "glass") {
      mat.metalness = 0.26;
      mat.roughness = 0.23;
      mat.color.setRGB(1.08, 0.96, 0.88);
    } else if (key === "asphalt_03_Diffuse") {
      mat.color.setRGB(0.96, 0.84, 0.78);
      mat.roughness = 0.95;
    } else if (key === "siding") {
      mat.roughness = 0.72;
    }
    if (mat.alphaTest) mat.alphaToCoverage = false;
    materials.set(key, mat);
    return mat;
  }
  // Batches use one depth-tested reveal in both the colour pass and the shadow map.
  function shader(mat, cut, plant) {
    const ground = /meadow|grass|earth|asphalt/i.test(mat.name);
    mat.customProgramCacheKey = () =>
      (plant ? "wind" : "rigid") + (ground ? "-ground" : "");
    mat.onBeforeCompile = (program) => {
      Object.assign(program.uniforms, { cut, breeze, clock, screen });
      program.vertexShader =
        "uniform float breeze,clock; uniform mat4 screen; varying vec4 projected;\n" +
        program.vertexShader;
      program.vertexShader = program.vertexShader.replace(
        "#include <project_vertex>",
        `
        vec4 p=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          p=instanceMatrix*p;
        #endif
        p=modelMatrix*p;
        ${ground ? "vWorld=p.xz;" : ""}
        projected=screen*p;
        ${plant ? "transformed.x+=(sin(p.x*.7+clock+p.z*.4)+.35*sin(clock*2.3+p.z*1.7+p.y))*breeze*min(.18,max(0.,p.y*.019));" : ""}
        #include <project_vertex>
      `,
      );
      if (plant)
        program.fragmentShader = program.fragmentShader.replace(
          "#include <normal_fragment_begin>",
          "#include <normal_fragment_begin>\n normal *= faceDirection;",
        );
      if (ground) {
        program.vertexShader = "varying vec2 vWorld;\n" + program.vertexShader;
        program.fragmentShader =
          `varying vec2 vWorld;
          float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
          float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
            return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
        ` +
          program.fragmentShader.replace(
            "#include <map_fragment>",
            `#include <map_fragment>
          diffuseColor.rgb*=.82+.24*vn(vWorld*.11)+.12*vn(vWorld*.9);`,
          );
      }
      program.fragmentShader =
        "uniform vec2 cut; varying vec4 projected;\n" + program.fragmentShader;
      program.fragmentShader = program.fragmentShader.replace(
        "#include <clipping_planes_fragment>",
        `
        #include <clipping_planes_fragment>
        if(cut.y>0.){
          vec2 uv=projected.xy/projected.w*.5+.5;
          float edge=(uv.x+.44*uv.y)/1.44;
          float grain=fract(52.982*fract(dot(floor(uv*vec2(1650.,930.)),vec2(.06711,.005838))));
          edge+=(grain-.5)*.06;
          if(edge*cut.y+cut.x<.5)discard;
        }
      `,
      );
    };
  }
  function batch(root, name, stage) {
    const group = new T.Group();
    group.name = name;
    const cut = { value: new T.Vector2(1, 0) };
    const same = new Map(),
      solid = new Map();
    root.updateMatrixWorld(true);
    root.traverse((o) => {
      if (!o.isMesh) return;
      if (!same.has(o.geometry)) same.set(o.geometry, []);
      same.get(o.geometry).push(o);
    });
    const mapped = new Map();
    for (const [geometry, objects] of same) {
      const first = objects[0],
        key = first.material.name;
      if (!mapped.has(key)) {
        // Vehicle glass and tyre rubber ("stone") have their own exported PBR values.
        const mat = name === "vehicles" ? first.material : finish(first.material).clone();
        const plant = mat.alphaTest > 0 || key === "leaves";
        if (key.startsWith("tree-")) {
          mat.side = T.DoubleSide;
          mat.shadowSide = T.DoubleSide;
        }
        shader(mat, cut, plant);
        const depth = new T.MeshDepthMaterial({
          depthPacking: T.RGBADepthPacking,
          map: mat.map,
          alphaTest: mat.alphaTest,
          side: mat.side,
        });
        shader(depth, cut, plant);
        mapped.set(key, { mat, depth });
      }
      const { mat, depth } = mapped.get(key);
      if (objects.length > 1) {
        const mesh = new T.InstancedMesh(geometry, mat, objects.length);
        objects.forEach((o, i) => mesh.setMatrixAt(i, o.matrixWorld));
        mesh.name = first.name;
        mesh.customDepthMaterial = depth;
        group.add(mesh);
      } else {
        if (!solid.has(key)) solid.set(key, []);
        if (!geometry.attributes.uv)
          geometry.setAttribute(
            "uv",
            new T.BufferAttribute(
              new Float32Array(geometry.attributes.position.count * 2),
              2,
            ),
          );
        solid.get(key).push(geometry.applyMatrix4(first.matrixWorld));
      }
    }
    for (const [key, list] of solid) {
      const { mat, depth } = mapped.get(key);
      const geo = list.length === 1 ? list[0] : mergeGeometries(list);
      const mesh = new T.Mesh(geo, mat);
      mesh.customDepthMaterial = depth;
      mesh.name = key;
      group.add(mesh);
      if (list.length > 1) list.forEach((g) => g.dispose());
    }
    for (const mesh of group.children) {
      mesh.receiveShadow = true;
      mesh.castShadow = stage >= 1 || mesh.material.alphaTest > 0;
      if (mesh.material.name.startsWith("grass_")) mesh.castShadow = false;
    }
    const accents = [...mapped.values()]
      .map(({ mat }) => mat)
      .filter((mat) => name !== "vehicles" && /^(stone|siding|earth)$/.test(mat.name));
    if (name !== "vehicles") {
      for (const { mat } of mapped.values()) {
        if (mat.name === "glass") {
          mat.emissive.copy(warmGlassColor);
          mat.emissiveIntensity = active.night * 0.78;
          buildingGlass.push(mat);
        }
      }
    }
    // GLTFLoader sanitizes node.name and keeps the original name on the parent of both primitives.
    if (name === "details") {
      const lamps = root.children.filter((node) => node.userData.name?.includes("Street LED"));
      const road = scene.getObjectByName("roads").getObjectByName("asphalt_03_Diffuse");
      const down = new T.Vector3(0, -1, 0);
      const ray = new T.Raycaster();
      const pool = new T.Object3D();
      lampPools = new T.InstancedMesh(lampPoolGeo, lampPoolMat, lamps.length);
      lampPools.count = 0;
      lampPools.visible = active.lampIntensity > 0.02;
      group.add(lampPools);
      for (const lamp of lamps) {
        const sprite = new T.Sprite(lampGlowMat);
        // Centre of the LED diffuser, just below its metal housing.
        sprite.position.set(1.09, 5.38, 0).applyMatrix4(lamp.matrixWorld);
        sprite.scale.set(2.4, 2.4, 1);
        sprite.visible = active.lampIntensity > 0.02;
        group.add(sprite);
        lampGlows.push(sprite);

        ray.set(sprite.position, down);
        const [hit] = ray.intersectObject(road);
        if (!hit) continue;
        pool.position.copy(hit.point).addScaledVector(hit.face.normal, 0.04);
        pool.quaternion.setFromUnitVectors(pool.up, hit.face.normal);
        pool.updateMatrix();
        lampPools.setMatrixAt(lampPools.count++, pool.matrix);
      }
    }
    groups.push({ group, stage, cut, accents });
    scene.add(group);
    group.visible = false;
    return group;
  }

  const groups = [],
    loader = new GLTFLoader();

  function disposeTree(root) {
    root.traverse((mesh) => {
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      mesh.customDepthMaterial?.dispose();
      mesh.material.map?.dispose();
      mesh.material.map?.image?.close?.();
      mesh.material.dispose();
      if (mesh.isInstancedMesh) mesh.dispose();
    });
  }

  let animation;
  signal.addEventListener(
    "abort",
    () => {
      cancelAnimationFrame(animation);
      observer.disconnect();
      sky.removeFromParent();
      sky.dispose();
      disposeTree(scene);
      for (const mat of materials.values()) mat.dispose();
      lampGlowMat.dispose();
      lampPoolMat.dispose();
      landscapePoolMat.dispose();
      lampGlowTex.dispose();
      lampPoolTex.dispose();
      lampPoolGeo.dispose();
      landscapePoolGeo.dispose();
      sun.shadow.dispose();
      reflection?.dispose();
      pmrem.dispose();
      gpu.dispose();
    },
    { once: true },
  );

  climate();
  reflections();

  let treesReady = false;
  async function load(name, stage) {
    const response = await request(name + ".glb.gz", signal);
    // Hosts with Content-Encoding: gzip may already have decoded the body.
    const bytes = await response.arrayBuffer();
    const header = new Uint8Array(bytes, 0, 2);
    const buffer = header[0] === 0x1f && header[1] === 0x8b
      ? await new Response(
          new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")),
        ).arrayBuffer()
      : bytes;
    signal.throwIfAborted();
    const model = await loader.parseAsync(buffer, assets);
    if (signal.aborted) {
      disposeTree(model.scene);
      return;
    }
    if (name === "details") {
      // This GLB also contains the park's bollards, litter bins and flower beds.
      const parkDetails = new T.Group();
      for (const node of [...model.scene.children]) {
        if (!node.userData.name?.includes("Street LED")) parkDetails.add(node);
      }
      batch(parkDetails, "park-details", stages.findIndex((names) => names.includes("park")));
    }
    const group = batch(model.scene, name, stage);
    // The crown texture arrives with the first villa or apartment, after the terrain.
    if (!mobile && !treesReady && materials.has("tree-tuft")) {
      nearTrees();
      treesReady = true;
      gpu.shadowMap.needsUpdate = true;
    }
    // Compile the next stage while the other models are downloading.
    await gpu.compileAsync(group, camera, scene);
  }

  await Promise.all(stages[0].map((name) => load(name, 0)));
  signal.throwIfAborted();

  const queue = stages.flatMap((names, stage) =>
    names
      .filter((name) => stage > 0 && !(mobile && name === "vehicles"))
      .map((name) => ({ name, stage })),
  );
  let pending = 0;
  let parkPending = true;
  function loadAhead() {
    while (pending < 2 && queue.length && !signal.aborted) {
      if (mobile && frame === 1 && queue[0].name !== "details") return;
      if (queue[0].name === "vehicles" && frame < 45) return;
      const { name, stage } = queue.shift();
      pending++;
      load(name, stage)
        .catch((error) => {
          if (!signal.aborted) console.warn(`Cannot load ${name}`, error);
        })
        .finally(() => {
          if (name === "park") parkPending = false;
          pending--;
          dirty = true;
          loadAhead();
        });
    }
  }

  // Share a single crown and trunk batch across all landscape tree species.
  function nearTrees() {
    const tuft = materials.get("tree-tuft");
    const { group, cut } = groups.find((row) => row.group.name === "landscape");
    const near = [];
    for (const mesh of group.children) {
      if (!mesh.isInstancedMesh || !mesh.material.name.startsWith("tree-"))
        continue;
      mesh.geometry.computeBoundingBox();
      const m = new T.Matrix4();
      let far = 0;
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, m);
        const box = mesh.geometry.boundingBox.clone().applyMatrix4(m);
        const c = box.getCenter(new T.Vector3()),
          size = box.getSize(new T.Vector3());
        const close = flight.frames.some(
          (f) => (f[0] - c.x) ** 2 + (f[2] - c.z) ** 2 < 55 ** 2,
        );
        if (!close) {
          mesh.setMatrixAt(far++, m);
          continue;
        }
        const w = Math.max(size.x, size.z) * (0.64 + 0.08 * Math.sin(i * 4.1));
        near.push(
          new T.Matrix4().compose(
            new T.Vector3(c.x, box.min.y, c.z),
            new T.Quaternion().setFromAxisAngle(
              new T.Vector3(0, 1, 0),
              i * 2.4,
            ),
            new T.Vector3(w, size.y * 0.87, w),
          ),
        );
      }
      mesh.count = far;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const quads = [];
    for (let i = 0; i < 220; i++) {
      const q = new T.PlaneGeometry(0.21, 0.21);
      q.rotateX((rnd() - 0.5) * 2.2);
      q.rotateY(rnd() * Math.PI * 2);
      const v = new T.Vector3(
        rnd() * 2 - 1,
        rnd() * 2 - 1,
        rnd() * 2 - 1,
      ).normalize();
      const radius = 0.45 + 0.55 * Math.sqrt(rnd());
      q.translate(
        v.x * 0.4 * radius,
        0.65 + v.y * 0.29 * radius,
        v.z * 0.4 * radius,
      );
      // Soft outward normals approximate the light received by a spray of leaves.
      v.y = v.y * 0.6 + 0.78;
      v.normalize();
      for (let j = 0; j < 4; j++) q.attributes.normal.setXYZ(j, v.x, v.y, v.z);
      quads.push(q);
    }
    const crown = mergeGeometries(quads);
    const trunk = new T.CylinderGeometry(0.022, 0.045, 0.64, 6).translate(
      0,
      0.32,
      0,
    );
    const bark = new T.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 1 });
    bark.name = "bark";
    const leaves = tuft.clone();
    leaves.side = leaves.shadowSide = T.DoubleSide;
    leaves.color.setRGB(1.14, 1.16, 1);
    leaves.emissiveMap = leaves.map;
    leaves.emissive.setRGB(0.23, 0.25, 0.16);
    leaves.alphaTest = 0.34;
    for (const [geo, mat] of [
      [crown, leaves],
      [trunk, bark],
    ]) {
      const plant = mat === leaves;
      shader(mat, cut, plant);
      const depth = new T.MeshDepthMaterial({
        depthPacking: T.RGBADepthPacking,
        map: mat.map,
        alphaTest: mat.alphaTest,
        side: mat.side,
      });
      shader(depth, cut, plant);
      const tree = new T.InstancedMesh(geo, mat, near.length);
      near.forEach((x, i) => tree.setMatrixAt(i, x));
      tree.customDepthMaterial = depth;
      tree.castShadow = true;
      tree.receiveShadow = !plant;
      group.add(tree);
    }
  }

  const quality = [
    {
      name: "high",
      scale: mobile ? 1.25 : 1.75,
      shadow: mobile ? 1024 : 2048,
      cards: 220,
      windMs: 32,
    },
    { name: "medium", scale: 1, shadow: 1024, cards: 150, windMs: 48 },
    { name: "low", scale: 0.75, shadow: 512, cards: 96, windMs: 80 },
  ];
  function setQuality(index) {
    level = index;
    const mode = quality[index];
    ratio = Math.min(devicePixelRatio, mode.scale);
    sun.shadow.radius = Math.max(0.8, mode.shadow / 1024);
    if (sun.shadow.mapSize.x !== mode.shadow) {
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
      sun.shadow.mapSize.setScalar(mode.shadow);
    }
    for (const { group } of groups) {
      for (const mesh of group.children) {
        if (group.name === "landscape" && mesh.material.name === "tree-tuft")
          mesh.geometry.setDrawRange(0, mode.cards * 6);
        if (mesh.material.name.startsWith("grass_")) mesh.visible = index !== 2;
      }
    }
    canvas.dataset.quality = mode.name;
    applyAtmosphere();
    resize();
  }
  setQuality(mobile ? 1 : 0);

  let frame = 1;
  let introProgress = 0; // 0 = outside entrance arch, 1 = seamless handoff to untouched frame 1
  const { smoothstep, lerp } = T.MathUtils;
  const position = new T.Vector3();
  const introLookTarget = new T.Vector3();
  const introLookMat = new T.Matrix4();
  const introQuat = new T.Quaternion();
  const frame1Quat = new T.Quaternion();
  const worldUp = new T.Vector3(0, 1, 0);
  const f0 = flight.frames[0];
  const introCurve = new T.CatmullRomCurve3(
    [
      new T.Vector3(122, 8.2, 3.5), // Straight east approach facing NEXUS HOMES signage
      new T.Vector3(110, 8.0, 3.5), // Close readable composition of the entrance arch
      new T.Vector3(102, 16.5, 10.5), // Smooth rise cleanly above the canopy fascia (y=7.7 max)
      new T.Vector3(96, 40, 68), // Sweeping climb revealing the plotted development
      new T.Vector3(f0[0], f0[1], f0[2]), // Exact untouched Frame 1 starting position
    ],
    false,
    "centripetal",
    0.5,
  );
  const introLookCurve = new T.CatmullRomCurve3(
    [
      new T.Vector3(ARCH_SIGN_TARGET[0], ARCH_SIGN_TARGET[1], ARCH_SIGN_TARGET[2]),
      new T.Vector3(ARCH_SIGN_TARGET[0], ARCH_SIGN_TARGET[1], ARCH_SIGN_TARGET[2]),
      new T.Vector3(72, 6, 12),
      new T.Vector3(24, 4, 34),
      new T.Vector3(12, 2, 40),
    ],
    false,
    "centripetal",
    0.5,
  );
  // Surface hits from the four GLBs at the category stops, with clear sightlines in these frames.
  const targets = [
    { name: "plots", start: 48, end: 88, point: new T.Vector3(39.31, 0.119, 40.838) },
    { name: "south-villas", start: 116, end: 144, point: new T.Vector3(10.132, 5.014, 46.642) },
    { name: "apartment", start: 176, end: 200, point: new T.Vector3(-45.136, 7.975, -26.98) },
    { name: "commercial", start: 229, end: 252, point: new T.Vector3(48.371, 5.705, -11.54) },
  ];
  const projected = new T.Vector3();
  let visibleNote;
  function updateAnnotation(f, missing) {
    const { x: width, y: height } = viewport;
    let next;
    if (!missing && width >= 1024 && height >= 540) {
      const index = targets.findIndex(({ start, end }) => f >= start && f <= end);
      const target = targets[index];
      if (target && groups.some(({ group }) => group.name === target.name && group.visible)) {
        projected.copy(target.point).applyMatrix4(screen.value);
        const x = (1 + projected.x) * width / 2;
        const y = (1 - projected.y) * height / 2;
        // Keep the whole leader and label clear of the story, controls and chat widgets.
        if (Math.abs(projected.z) <= 1 && x > width * 0.55 && x < width - 264 &&
            y > 216 && y < height - 180) {
          next = annotations[index];
          next.style.transform = `translate3d(${x}px,${y}px,0)`;
        }
      }
    }
    if (next !== visibleNote) {
      visibleNote?.removeAttribute("data-visible");
      next?.setAttribute("data-visible", "");
      visibleNote = next;
    }
  }
  let previousReveal = false;
  function draw(f) {
    const lo = Math.max(0, Math.min(flight.frames.length - 1, Math.floor(f) - 1)),
      hi = Math.min(flight.frames.length - 1, lo + 1);
    const [x, y, z, pitch, yaw, offset, slope] = flight.frames[lo].map(
      (v, i) => lerp(v, flight.frames[hi][i], Math.max(0, Math.min(1, f - lo - 1))),
    );
    const p = (f - 1) / (flight.frames.length - 1);
    const plots = smoothstep(p, 0.09, 0.2) - smoothstep(p, 0.27, 0.36);
    const villa = smoothstep(p, 0.32, 0.43);
    const apartment = smoothstep(p, 0.49, 0.62);
    const commercial = smoothstep(p, 0.68, 0.8);
    const aerial = smoothstep(p, 0.85, 1);
    const portrait = T.MathUtils.clamp((1.4 - camera.aspect) / 0.7, 0, 1);
    const gutter = lerp(0.21, 0.015, portrait);
    const tilt = lerp(0.045, 0.21, portrait);
    let pan = yaw + gutter;
    let angle = pitch - tilt;
    camera.position.set(x, y, z);

    // Blend into close passes over the surveyed GLB centres, then rejoin the flight.
    function focus(weight, px, py, pz, tx, ty, tz) {
      if (!weight) return;
      const distance = Math.hypot(px - tx, pz - tz);
      camera.position.lerp(position.set(px, py, pz), weight);
      pan = lerp(pan, Math.atan2(px - tx, pz - tz) + gutter, weight);
      angle = lerp(angle, Math.atan2(ty - py, distance) - tilt, weight);
    }
    focus(villa, x - 6, y - 3, z - 12, 6, 4, 42);
    focus(apartment, -51 + x * 0.4, 14, 3 + portrait * 8, -46, 7, -34);
    focus(commercial, 36 - (x + 39) * 0.7, 11, 14 + portrait * 7, 48, 5, -17);
    camera.position.lerp(position.set(x, y, z), aerial);
    camera.rotation.set(
      lerp(angle, pitch - tilt, aerial),
      lerp(pan, yaw + gutter, aerial),
      0, "YXZ",
    );

    // Prepend smooth east-side entrance arrival spline seamlessly ending at Frame 1
    if (introProgress < 1) {
      const u = introProgress;
      const eased = u * u * (3 - 2 * u); // Gentle drone ease in/out
      const blendToFrame1 = smoothstep(u, 0.42, 1);
      frame1Quat.copy(camera.quaternion);
      introCurve.getPoint(eased, camera.position);
      introLookCurve.getPoint(eased, introLookTarget);
      introLookMat.lookAt(camera.position, introLookTarget, worldUp);
      introQuat.setFromRotationMatrix(introLookMat);
      camera.quaternion.copy(introQuat).slerp(frame1Quat, blendToFrame1);
    }

    camera.updateMatrixWorld();
    screen.value.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    const highlights = {
      plots: plots * 0.045,
      "south-villas": (villa - apartment) * 0.18,
      apartment: (apartment - commercial) * 0.18,
      commercial: (commercial - aerial) * 0.18,
    };
    let revealing = false;
    for (const { group, stage, cut, accents } of groups) {
      for (const mat of accents) {
        mat.emissive.copy(mat.color);
        mat.emissiveIntensity = highlights[group.name] ?? 0;
      }
      const [start, end] = phases[stage];
      const visible = f >= start && (group.name !== "park-details" ||
        groups.some((row) => row.group.name === "park"));
      if (visible !== group.visible) gpu.shadowMap.needsUpdate = true;
      group.visible = visible;
      if (visible && f < end) {
        cut.value.set(slope < 0 ? offset : 1 - offset, Math.abs(slope));
        revealing = true;
      } else cut.value.set(1, 0);
    }
    // Camera motion alone doesn't change the directional shadow map.
    if (dirty && (revealing || previousReveal))
      gpu.shadowMap.needsUpdate = true;
    previousReveal = revealing;
    // A late or failed download must never frame a neighbouring property instead.
    const subject = p >= 0.75 && p < 0.9 ? "commercial"
      : p >= 0.55 && p < 0.75 ? "apartment"
      : p >= 0.35 && p < 0.55 ? "south-villas"
      : null;
    const missing =
      (subject === "south-villas" && parkPending) ||
      (subject && !groups.some(({ group }) => group.name === subject));
    canvas.toggleAttribute("data-missing", Boolean(missing));
    if (dirty) updateAnnotation(f, missing);
    if (!missing) gpu.render(scene, camera);
    dirty = false;
  }

  function stepTransition(t) {
    if (!transitioning) return false;
    const raw = Math.max(0, Math.min(1, (t - transitionStart) / transitionMs));
    const k = raw * raw * (3 - 2 * raw); // smoothstep easing
    for (const key of [
      "sunlight",
      "elevation",
      "sky",
      "fog",
      "exposure",
      "wind",
      "warmth",
      "hemiIntensity",
      "skyGain",
      "envIntensity",
      "showSunDisc",
      "cloudCoverage",
      "cloudDensity",
      "cloudElevation",
      "cloudSpeed",
      "night",
      "lampIntensity",
    ]) {
      active[key] = T.MathUtils.lerp(fromState[key], toState[key], k);
    }
    active.skyTint = [0, 1, 2].map((i) =>
      T.MathUtils.lerp(fromState.skyTint[i], toState.skyTint[i], k),
    );
    for (const colorKey of [
      "sunColor",
      "fogColor",
      "hemiSky",
      "hemiGround",
    ]) {
      cTmpA.set(fromState[colorKey]).lerp(cTmpB.set(toState[colorKey]), k);
      active[colorKey] = cTmpA.getHex();
    }
    applyAtmosphere();
    if (raw >= 1) {
      transitioning = false;
      if (needsReflections) {
        needsReflections = false;
        reflections();
      }
    }
    return true;
  }

  let last = 0,
    moving = false,
    samples = 0,
    elapsed = 0;
  function tick(t) {
    if (signal.aborted) return;
    const delta = t - last;
    const animatingLighting = stepTransition(t);
    const changed = dirty || animatingLighting;
    if (
      changed ||
      (level < 2 && active.wind && delta >= quality[level].windMs)
    ) {
      if (last && delta > 200 && level < 2 && !document.hidden && !animatingLighting) {
        setQuality(level + 1);
      } else if (changed && moving && delta < 200 && !animatingLighting) {
        elapsed += delta;
        samples++;
        if (samples >= 24 && elapsed >= 900) {
          const fps = (1000 * samples) / elapsed;
          if (fps < (mobile ? 24 : 42) && level < 2) setQuality(level + 1);
          else if (fps > (mobile ? 46 : 56) && level > 0) setQuality(level - 1);
          samples = elapsed = 0;
        }
      }
      moving = changed;
      last = t;
      clock.value = t * 0.0014;
      // Gentle cloud drift synchronized with the existing render loop
      sky.material.uniforms.time.value = t * 0.001;
      draw(frame);
    }
    animation = requestAnimationFrame(tick);
  }
  const visibility = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(animation);
    if (entry.isIntersecting && !signal.aborted) {
      last = 0;
      dirty = true;
      animation = requestAnimationFrame(tick);
    }
  });
  visibility.observe(canvas);
  signal.addEventListener("abort", () => visibility.disconnect(), {
    once: true,
  });
  draw(1);
  loadAhead();
  return {
    seek(scrollProgress) {
      if (scrollProgress < INTRO_SCROLL_SHARE) {
        introProgress = Math.max(0, scrollProgress / INTRO_SCROLL_SHARE);
        frame = 1;
      } else {
        introProgress = 1;
        const progress = Math.max(
          0,
          Math.min(
            1,
            (scrollProgress - INTRO_SCROLL_SHARE) / (1 - INTRO_SCROLL_SHARE),
          ),
        );
        // Hold the clear plot layout until the second half of its chapter.
        const hold =
          smoothstep(progress, 0.1, 0.25) - smoothstep(progress, 0.25, 0.44);
        frame = 1 + progress * (flight.frames.length - 1) - 9 * hold;
      }
      loadAhead();
      dirty = true;
      return introProgress < 1 ? -1 : (frame - 1) / (flight.frames.length - 1);
    },
    setTimeOfDay(presetName) {
      const target = LIGHTING_PRESETS[presetName];
      if (!target) return;
      Object.assign(fromState, active, { skyTint: [...active.skyTint] });
      Object.assign(toState, target, { skyTint: [...target.skyTint] });
      transitionStart = performance.now();
      transitioning = true;
      needsReflections = true;
      dirty = true;
    },
    configure(key, value) {
      transitioning = false;
      active[key] = value;
      settings[key] = value;
      climate();
      if (key === "sky" || key === "elevation") reflections();
    },
  };
}
