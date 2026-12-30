// Pin the same Three.js release as the source assets and keep it out of the server bundle.
const cdn = "https://cdn.jsdelivr.net/npm/three@0.180.0/";
const loadModule = (path) =>
  import(
    /* webpackIgnore: true */ /* turbopackIgnore: true */ cdn + path + "+esm"
  );

const assets = "/images/development/";
const stages = [
  ["landscape"],
  ["plots"],
  ["roads"],
  ["entrance"],
  ["north-villas", "apartment"],
  ["commercial", "central-villas"],
  ["south-villas"],
  ["park"],
  ["vehicles", "details"],
];
const phases = [
  [0, 0],
  [9, 25],
  [27, 47],
  [49, 66],
  [68, 87],
  [89, 109],
  [111, 132],
  [134, 151],
  [153, 169],
];

async function request(name, signal) {
  const response = await fetch(assets + name, { signal, cache: "force-cache" });
  if (!response.ok) throw new Error(`Cannot load ${name}: ${response.status}`);
  return response;
}

export async function createFlight(canvas, settings, signal) {
  const [T, { GLTFLoader }, { Sky }, { mergeGeometries }, flight] =
    await Promise.all([
      loadModule(""),
      loadModule("examples/jsm/loaders/GLTFLoader.js/"),
      loadModule("examples/jsm/objects/Sky.js/"),
      loadModule("examples/jsm/utils/BufferGeometryUtils.js/"),
      request("flight.json", signal).then((response) => response.json()),
    ]);
  signal.throwIfAborted();
  const gpu = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(46, 1, 0.27, 2400);
  const mobile = canvas.clientWidth <= 700;
  const sun = new T.DirectionalLight(0xffefd8);
  const hemi = new T.HemisphereLight(0xcfe4ff, 0x8a7f62, 0.78);
  const sky = new Sky();
  sky.scale.setScalar(2200);
  scene.add(sky, sun, hemi);
  sky.material.fragmentShader = sky.material.fragmentShader.replace(
    "#include <tonemapping_fragment>",
    "gl_FragColor.rgb *= vec3(.46,.55,.65);\n#include <tonemapping_fragment>",
  );
  scene.fog = new T.FogExp2(0xadc3d6, settings.fog);
  gpu.toneMapping = T.ACESFilmicToneMapping;
  gpu.shadowMap.enabled = true;
  gpu.shadowMap.type = T.PCFSoftShadowMap;
  gpu.shadowMap.autoUpdate = false;
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(mobile ? 1024 : 2048);
  Object.assign(sun.shadow.camera, {
    left: -125,
    right: 125,
    top: 120,
    bottom: -120,
    near: 25,
    far: 470,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.045;
  sun.shadow.bias = -0.00018;
  const pmrem = new T.PMREMGenerator(gpu);
  let reflection;
  const skyScene = new T.Scene();
  const dome = sky.clone();
  skyScene.add(dome);
  const breeze = { value: 0 },
    clock = { value: 0 },
    screen = { value: new T.Matrix4() };
  let dirty = true;
  function climate() {
    const a = T.MathUtils.degToRad(settings.elevation);
    const dir = new T.Vector3(
      0.53 * Math.cos(a),
      Math.sin(a),
      0.848 * Math.cos(a),
    ).normalize();
    sun.position.copy(dir).multiplyScalar(245);
    sun.intensity = settings.sunlight;
    sun.color.set(0xffffff).lerp(new T.Color(0xffd2a0), settings.warmth);
    for (const obj of [sky, dome]) {
      const u = obj.material.uniforms;
      u.turbidity.value = settings.sky;
      u.rayleigh.value = 2.1;
      u.mieCoefficient.value = 0.004;
      u.sunPosition.value.copy(dir);
    }
    scene.fog.density = settings.fog;
    gpu.toneMappingExposure = settings.exposure;
    breeze.value = settings.wind;
    gpu.shadowMap.needsUpdate = true;
    dirty = true;
  }
  function reflections() {
    reflection?.dispose();
    reflection = pmrem.fromScene(skyScene, 0.04, 0.1, 2600, { size: 128 });
    scene.environment = reflection.texture;
    scene.environmentIntensity = 0.32;
    dirty = true;
  }
  climate();
  reflections();
  let ratio = Math.min(devicePixelRatio, mobile ? 1.25 : 1.75);
  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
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
    if (materials.has(key)) return materials.get(key);
    if (mat.map)
      mat.map.anisotropy = Math.min(4, gpu.capabilities.getMaxAnisotropy());
    if (!mat.map && mat.color) {
      const c = mat.color,
        l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
      if (l > 0.6) c.multiplyScalar(0.6 / l + (1 - 0.6 / l) * 0.35);
    }
    if (key === "glass") mat.envMapIntensity = 1.3;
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
        const mat = finish(first.material).clone();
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
      mesh.castShadow = stage >= 3 || mesh.material.alphaTest > 0;
      if (mesh.material.name.startsWith("grass_")) mesh.castShadow = false;
    }
    groups.push({ group, stage, cut });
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
      disposeTree(scene);
      sky.geometry.dispose();
      dome.material.dispose();
      sun.shadow.dispose();
      reflection?.dispose();
      pmrem.dispose();
      gpu.dispose();
    },
    { once: true },
  );

  async function load([name, stage]) {
    const response = await request(name + ".glb.gz", signal);
    const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
    const buffer = await new Response(stream).arrayBuffer();
    signal.throwIfAborted();
    const model = await loader.parseAsync(buffer, assets);
    if (signal.aborted) {
      disposeTree(model.scene);
      return;
    }
    const group = batch(model.scene, name, stage);
    // Compile the next stage while the other models are downloading.
    await gpu.compileAsync(group, camera, scene);
  }

  const queue = stages.flatMap((names, stage) =>
    names.map((name) => [name, stage]),
  );
  async function worker() {
    while (queue.length && !signal.aborted) await load(queue.shift());
  }
  await Promise.all([worker(), worker(), worker()]);
  signal.throwIfAborted();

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
    leaves.color.setRGB(1.35, 1.48, 1.15);
    leaves.emissiveMap = leaves.map;
    leaves.emissive.setRGB(0.32, 0.38, 0.26);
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
  nearTrees();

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
  let level = 0;
  function setQuality(index) {
    level = index;
    const mode = quality[index];
    ratio = Math.min(devicePixelRatio, mode.scale);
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
    resize();
  }
  setQuality(0);

  let frame = 1;
  let previousReveal = false;
  function draw(f) {
    const lo = Math.floor(f) - 1,
      hi = Math.min(flight.frames.length - 1, lo + 1);
    const [x, y, z, pitch, yaw, offset, slope] = flight.frames[lo].map((v, i) =>
      T.MathUtils.lerp(v, flight.frames[hi][i], f - lo - 1),
    );
    camera.position.set(x, y, z);
    camera.rotation.set(pitch, yaw, 0, "YXZ");
    camera.updateMatrixWorld();
    screen.value.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    let revealing = false;
    for (const { group, stage, cut } of groups) {
      const [start, end] = phases[stage];
      const visible = f >= start;
      if (visible !== group.visible) gpu.shadowMap.needsUpdate = true;
      group.visible = visible;
      if (visible && f < end) {
        cut.value.set(stage % 2 ? offset : 1 - offset, Math.abs(slope));
        revealing = true;
      } else cut.value.set(1, 0);
    }
    // Camera motion alone doesn't change the directional shadow map.
    if (dirty && (revealing || previousReveal))
      gpu.shadowMap.needsUpdate = true;
    previousReveal = revealing;
    gpu.render(scene, camera);
    dirty = false;
  }

  let last = 0,
    moving = false,
    samples = 0,
    elapsed = 0;
  function tick(t) {
    if (signal.aborted) return;
    const delta = t - last;
    const changed = dirty;
    if (changed || (settings.wind && delta >= quality[level].windMs)) {
      if (changed && moving && delta < 200) {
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
  return {
    seek(progress) {
      frame = 1 + progress * (flight.frames.length - 1);
      dirty = true;
    },
    configure(key, value) {
      settings[key] = value;
      climate();
      if (key === "sky" || key === "elevation") reflections();
    },
  };
}
