"use client";

/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/set-state-in-effect */

import { useLayoutEffect, useRef, useState } from "react";
// @ts-expect-error Three.js does not ship declarations in the approved dependency set.
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const steps = [
  {
    title: "Understanding Your Requirements",
    description:
      "We begin by understanding your lifestyle, preferences, budget and property goals to identify what matters most to you.",
  },
  {
    title: "Finding the Right Property",
    description:
      "Explore carefully selected properties that match your expectations, preferred locations and investment objectives.",
  },
  {
    title: "Property Visit & Evaluation",
    description:
      "Visit shortlisted properties, explore their surroundings and evaluate their features, location and overall potential.",
  },
  {
    title: "Documentation & Verification",
    description:
      "We help review property documents, ownership records and essential details to support a well-informed decision.",
  },
  {
    title: "Closing the Deal",
    description:
      "Complete the final formalities and move forward with confidence towards owning your chosen property.",
  },
];
const LAST = steps.length - 1;
const peaks = [45, 30, 52, 12, 24];

const { smoothstep, lerp } = THREE.MathUtils;

function buildStory(container: HTMLDivElement) {
  let renderer: any;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 100);
  camera.position.set(0, 3.2, 8.8);
  camera.lookAt(0, 1.45, 0);
  scene.add(new THREE.HemisphereLight(0xeaf3ff, 0x9a8468, 1.9));
  const sun = new THREE.DirectionalLight(0xffe6c4, 2.6);
  sun.position.set(4, 8, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  scene.add(sun);
  sun.shadow.radius = 5;
  const rim = new THREE.DirectionalLight(0xbcd4ff, 1.2);
  rim.position.set(-5, 4, -5);
  scene.add(rim);

  const mats = new Map<number, any>();
  const mat = (color: number) => {
    if (!mats.has(color))
      mats.set(
        color,
        new THREE.MeshStandardMaterial({ color, roughness: 0.75 }),
      );
    return mats.get(color);
  };
  const add = (parent: any, geo: any, color: number, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat(color));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (
    p: any,
    w: number,
    h: number,
    d: number,
    c: number,
    x = 0,
    y = 0,
    z = 0,
  ) => add(p, new THREE.BoxGeometry(w, h, d), c, x, y, z);
  const ball = (p: any, r: number, c: number, x = 0, y = 0, z = 0) =>
    add(p, new THREE.SphereGeometry(r, 24, 16), c, x, y, z);
  const rod = (
    p: any,
    a: number,
    b: number,
    h: number,
    c: number,
    x = 0,
    y = 0,
    z = 0,
  ) => add(p, new THREE.CylinderGeometry(a, b, h, 18), c, x, y, z);
  const group = (p: any, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    p.add(g);
    return g;
  };

  const oval = (
    p: any,
    c: number,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
  ) => {
    const m = ball(p, 1, c, x, y, z);
    m.scale.set(sx, sy, sz);
    return m;
  };
  // A smooth, tapered body part that hangs down from its joint.
  const segment = (p: any, c: number, length: number, radii: number[]) => {
    const points = radii.map(
      (r, i) =>
        new THREE.Vector2(r, -length + (length * i) / (radii.length - 1)),
    );
    points.unshift(new THREE.Vector2(0, -length - radii[0] * 0.5));
    points.push(new THREE.Vector2(0, radii[radii.length - 1] * 0.5));
    return add(p, new THREE.LatheGeometry(points, 32), c);
  };
  const capsule = (
    p: any,
    c: number,
    r: number,
    length: number,
    x: number,
    y: number,
    z: number,
  ) => add(p, new THREE.CapsuleGeometry(r, length, 6, 12), c, x, y, z);

  // Paints eyes, brows and lips onto the skin that wraps the head.
  function face(skin: number, lip: string, happy: boolean) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 512;
    const c = canvas.getContext("2d")!;
    c.fillStyle = `#${skin.toString(16).padStart(6, "0")}`;
    c.fillRect(0, 0, 1024, 512);
    const shape = (
      color: string,
      x: number,
      y: number,
      rx: number,
      ry: number,
    ) => {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      c.fill();
    };
    c.lineCap = "round";
    const line = (
      color: string,
      width: number,
      x1: number,
      y1: number,
      cx: number,
      cy: number,
      x2: number,
      y2: number,
    ) => {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(x1, y1);
      c.quadraticCurveTo(cx, cy, x2, y2);
      c.stroke();
    };
    [-58, 58].forEach((dx) => {
      const x = 256 + dx;
      shape("rgba(70,35,20,.18)", x, 240, 30, 19); // eye socket shade
      shape("#eee8e2", x, 242, 17, 8);
      shape("#3a2314", x, 242, 8, 8);
      shape("#0d0705", x, 242, 4, 4);
      shape("#fff", x + 3, 239, 2, 2);
      line("#24150e", 4, x - 19, 241, x, 227, x + 19, 241);
      line("#1b100b", 8, x - 27, 219, x, 204, x + 27, 217);
      shape("rgba(170,60,50,.12)", x + dx * 0.15, 290, 30, 20); // cheek
    });
    const lift = happy ? 14 : 3;
    if (happy) {
      shape("#f4eee8", 256, 335, 25, 9);
    }
    line(lip, 9, 224, 332 - lift, 256, 328, 288, 332 - lift);
    line(lip, 11, 228, 334 - lift, 256, 344 + lift, 284, 334 - lift);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return map;
  }

  function person(shirt: number, trousers: number, woman: boolean) {
    const skin = woman ? 0xb9825c : 0xa9714c;
    const hair = 0x17100d;
    const root = group(scene);
    const hips = group(root, 0, 1, 0);
    const smile = new THREE.Object3D();

    const torso = (
      woman
        ? [
            [0, -0.06],
            [0.19, -0.02],
            [0.185, 0.05],
            [0.148, 0.22],
            [0.19, 0.38],
            [0.215, 0.48],
            [0.228, 0.6],
            [0.17, 0.68],
            [0.065, 0.73],
            [0, 0.74],
          ]
        : [
            [0, -0.04],
            [0.175, 0],
            [0.17, 0.12],
            [0.175, 0.24],
            [0.235, 0.44],
            [0.262, 0.57],
            [0.205, 0.67],
            [0.075, 0.73],
            [0, 0.74],
          ]
    ).map(([r, y]) => new THREE.Vector2(r, y));
    add(hips, new THREE.LatheGeometry(torso, 48), shirt).scale.z = 0.64;
    oval(hips, trousers, 0, -0.01, 0, woman ? 0.19 : 0.176, 0.11, 0.125);
    if (woman) {
      const neckline = new THREE.Shape();
      neckline.moveTo(-0.075, 0.22);
      neckline.lineTo(0.075, 0.22);
      neckline.lineTo(0, 0);
      add(hips, new THREE.ShapeGeometry(neckline), 0xf6f2ea, 0, 0.47, 0.149);
      [-1, 1].forEach(
        (k) =>
          (capsule(
            hips,
            0x313a57,
            0.014,
            0.21,
            k * 0.052,
            0.58,
            0.148,
          ).rotation.z = -k * 0.32),
      );
      [0.3, 0.4].forEach((y) =>
        ball(hips, 0.013, 0xd4a64a, 0.012, y, 0.125 + (y - 0.3) * 0.13),
      );
    } else {
      box(hips, 0.022, 0.55, 0.008, 0x5590cc, 0, 0.36, 0.142);
      [0.2, 0.32, 0.44, 0.56].forEach((y) =>
        ball(hips, 0.009, 0xf2f5fa, 0, y, 0.154),
      );
      [-1, 1].forEach(
        (k) =>
          (capsule(
            hips,
            0x5a97d4,
            0.017,
            0.07,
            k * 0.052,
            0.72,
            0.075,
          ).rotation.z = k * 1.05),
      );
      const belt = rod(hips, 0.178, 0.178, 0.045, 0x2a1b12, 0, 0.02);
      belt.scale.z = 0.68;
    }
    rod(hips, woman ? 0.048 : 0.06, woman ? 0.058 : 0.075, 0.17, skin, 0, 0.79);

    // One continuous head, narrowed towards the chin.
    const skull = new THREE.SphereGeometry(1, 64, 48);
    const points = skull.attributes.position;
    for (let v = 0; v < points.count; v++) {
      const y = points.getY(v);
      if (y < 0) {
        points.setX(v, points.getX(v) * (1 - y * y * (woman ? 0.36 : 0.24)));
        points.setZ(v, points.getZ(v) * (1 - y * y * 0.16));
      }
    }
    skull.computeVertexNormals();
    const lip = woman ? "#94403f" : "#71392f";
    const calm = face(skin, lip, false);
    const happy = face(skin, lip, true);
    const head = group(hips, 0, 0.985, 0);
    const front = new THREE.Mesh(
      skull,
      new THREE.MeshStandardMaterial({ map: calm, roughness: 0.6 }),
    );
    front.scale.set(0.128, 0.165, 0.14);
    front.castShadow = true;
    front.onBeforeRender = () =>
      (front.material.map = smile.scale.y > 0.7 ? happy : calm);
    head.add(front);
    capsule(head, skin, 0.015, 0.045, 0, -0.012, 0.138).rotation.x = -0.28;
    oval(head, skin, 0, -0.042, 0.14, 0.026, 0.017, 0.019);
    [-1, 1].forEach((k) =>
      oval(head, skin, k * 0.128, -0.006, -0.008, 0.017, 0.037, 0.026),
    );

    const cap = add(
      head,
      new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.54),
      hair,
      0,
      0.018,
      -0.008,
    );
    cap.scale.set(0.138, woman ? 0.168 : 0.172, 0.152);
    cap.rotation.x = -0.52;
    if (woman) {
      oval(head, hair, 0, -0.03, -0.075, 0.138, 0.155, 0.09);
      oval(head, hair, 0, -0.085, -0.17, 0.078, 0.072, 0.07);
      [-1, 1].forEach((k) => {
        capsule(head, hair, 0.022, 0.13, k * 0.12, 0.02, 0.035).rotation.z =
          -k * 0.14;
        ball(head, 0.012, 0xd4a64a, k * 0.135, -0.05, 0);
      });
    } else {
      oval(head, hair, 0.015, 0.138, 0.05, 0.1, 0.045, 0.09).rotation.z = -0.15;
    }

    const arms = [-1, 1].map((side) => {
      const shoulder = group(hips, side * (woman ? 0.245 : 0.278), 0.6, 0);
      oval(shoulder, shirt, -side * 0.015, 0, 0, 0.08, 0.075, 0.072);
      segment(shoulder, shirt, 0.36, [0.052, 0.058, 0.068, 0.072]);
      const elbow = group(shoulder, 0, -0.36, 0);
      segment(elbow, shirt, 0.28, [0.038, 0.044, 0.056, 0.052]);
      rod(elbow, 0.041, 0.041, 0.035, woman ? 0xf6f2ea : 0x5590cc, 0, -0.28);
      rod(elbow, 0.027, 0.03, 0.07, skin, 0, -0.32);
      oval(elbow, skin, 0, -0.375, 0, 0.022, 0.048, 0.037);
      [-0.025, -0.008, 0.009, 0.026].forEach((z) =>
        capsule(elbow, skin, 0.008, 0.048, 0, -0.44, z),
      );
      const thumb = capsule(elbow, skin, 0.012, 0.055, 0, -0.37, 0.065);
      thumb.rotation.x = Math.PI / 2;
      return { shoulder, elbow, thumb };
    });
    const legs = [-0.095, 0.095].map((x) => {
      const hip = group(hips, x, 0, 0);
      segment(hip, trousers, 0.5, [0.062, 0.07, 0.088, 0.092]);
      const knee = group(hip, 0, -0.5, 0);
      segment(knee, trousers, 0.43, [0.048, 0.05, 0.066, 0.062]);
      capsule(
        knee,
        woman ? 0x151316 : 0x3b2416,
        0.052,
        0.15,
        0,
        -0.455,
        0.055,
      ).rotation.x = Math.PI / 2;
      return { hip, knee };
    });
    return { root, hips, smile, arms, legs };
  }
  const buyer = person(0x3f78b8, 0x343b48, false);
  const agent = person(0x1e2439, 0x1c2133, true);

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const c = canvas.getContext("2d")!;
  const gradient = c.createRadialGradient(128, 128, 60, 128, 128, 128);
  gradient.addColorStop(0, "#fff");
  gradient.addColorStop(1, "#000");
  c.fillStyle = gradient;
  c.fillRect(0, 0, 256, 256);
  const fade = new THREE.CanvasTexture(canvas);

  const sets = [0, 1, 2, 3, 4].map((i) => {
    const g = group(scene);
    // Soft-edged ground, so there is no hard rim to clip against the frame.
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(3.4, 64),
      new THREE.MeshStandardMaterial({
        color: i === 2 || i === 4 ? 0x7f9a63 : 0xd9d0c0,
        alphaMap: fade,
        transparent: true,
        roughness: 1,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.scale.y = 0.6;
    floor.receiveShadow = true;
    g.add(floor);
    return g;
  });
  const table = (p: any) => {
    box(p, 1.8, 0.09, 1.1, 0xa87b52, 0, 0.9, 0.1);
    [-0.8, 0.8].forEach((x) =>
      [-0.35, 0.55].forEach((z) =>
        rod(p, 0.04, 0.04, 0.86, 0x6e4c31, x, 0.43, z),
      ),
    );
  };
  [0, 1, 3].forEach((i) => {
    table(sets[i]);
    [-1.5, 1.5].forEach((x) => {
      box(sets[i], 0.6, 0.08, 0.6, 0x8d98a5, x, 0.5);
      box(sets[i], 0.08, 0.8, 0.6, 0x8d98a5, x * 1.2, 0.9);
      rod(sets[i], 0.05, 0.2, 0.5, 0x555b66, x, 0.23);
    });
  });

  // Scene 1: notepad and the three needs (home, budget, location).
  box(sets[0], 0.34, 0.02, 0.44, 0xfffdf6, 0.55, 0.96, 0.2);
  const icons = [-1.1, 0, 1.1].map((x) => group(sets[0], x, 2.85, 0));
  box(icons[0], 0.4, 0.3, 0.3, 0xf3efe6);
  add(
    icons[0],
    new THREE.ConeGeometry(0.36, 0.26, 4),
    0xc4624a,
    0,
    0.28,
  ).rotation.y = Math.PI / 4;
  [0, 1, 2].forEach((k) =>
    rod(icons[1], 0.21, 0.21, 0.08, 0xd4a64a, k * 0.03, -0.12 + k * 0.1),
  );
  const pin = (p: any, x: number, y: number, z: number, s: number) => {
    const g = group(p, x, y, z);
    add(
      g,
      new THREE.ConeGeometry(0.13, 0.3, 20),
      0xd9534f,
      0,
      0.15,
    ).rotation.x = Math.PI;
    ball(g, 0.15, 0xd9534f, 0, 0.35);
    ball(g, 0.06, 0xffffff, 0, 0.35, 0.13);
    g.scale.setScalar(s);
    return g;
  };
  pin(icons[2], 0, -0.2, 0, 1);

  // Scene 2: tablet, map, pins and the shortlisted plot.
  const tablet = group(sets[1], 0.55, 1.2, 0.25);
  box(tablet, 0.62, 0.43, 0.04, 0x222833);
  box(tablet, 0.55, 0.36, 0.01, 0x9fd0e8, 0, 0, 0.025);
  tablet.rotation.set(-0.35, -0.3, 0);
  box(sets[1], 2.5, 1.35, 0.07, 0xdce8d2, 0, 2.45, -0.8);
  [-0.45, 0.45].forEach((x) =>
    box(sets[1], 0.09, 1.35, 0.02, 0xffffff, x, 2.45, -0.75),
  );
  box(sets[1], 2.5, 0.09, 0.02, 0xffffff, 0, 2.4, -0.75);
  const chosen = box(sets[1], 0.62, 0.46, 0.03, 0xd4a64a, 0, 2.74, -0.75);
  const pins = [
    [-0.85, 2.05],
    [0, 2.7],
    [0.85, 2.15],
  ].map(([x, y]) => pin(sets[1], x, y, -0.65, 0.8));

  // Scenes 3 and 5: open land with boundary stones and trees.
  [2, 4].forEach((i) => {
    [-2.6, -1.3, 0, 1.3, 2.6].forEach((x) =>
      box(sets[i], 0.2, 0.34, 0.2, 0xd9d5cc, x, 0.16, -1.7),
    );
    [
      [-2.7, -2],
      [2.5, -2.3],
      [1.6, -2.7],
      [-1.4, -2.8],
    ].forEach(([x, z]) => {
      rod(sets[i], 0.07, 0.11, 1, 0x70503a, x, 0.5, z);
      [
        [0, 1.3, 0.5],
        [0.3, 1.1, 0.35],
        [-0.3, 1.15, 0.38],
      ].forEach(([dx, y, r]) =>
        add(
          sets[i],
          new THREE.IcosahedronGeometry(r, 1),
          0x56784a,
          x + dx,
          y,
          z,
        ),
      );
    });
  });

  // Scene 4: documents, green checks and a magnifying glass.
  const checks = [-0.6, 0, 0.6].map((x) => {
    const sheet = group(sets[3], x, 1.28, 0.1);
    box(sheet, 0.48, 0.66, 0.02, 0xfffdf6);
    [0.18, 0.06, -0.06, -0.18].forEach((y) =>
      box(sheet, 0.34, 0.025, 0.01, 0x9aa0aa, 0, y, 0.015),
    );
    sheet.rotation.x = -0.35;
    const check = group(sets[3], x, 1.9, 0.1);
    box(check, 0.08, 0.18, 0.06, 0x35a862, -0.08, -0.02).rotation.z = 0.75;
    box(check, 0.08, 0.34, 0.06, 0x35a862, 0.07, 0.04).rotation.z = -0.65;
    return check;
  });
  const lens = group(sets[3], 0, 1.35, 0.5);
  add(lens, new THREE.TorusGeometry(0.2, 0.035, 12, 32), 0x333a45);
  rod(lens, 0.03, 0.03, 0.3, 0x333a45, 0.23, -0.23).rotation.z = 0.78;

  // Scene 5: contract, pen and property file.
  box(sets[4], 0.8, 0.09, 0.8, 0xa87b52, -0.45, 0.9, 0.1);
  [-0.78, -0.12].forEach((x) =>
    [-0.23, 0.43].forEach((z) =>
      rod(sets[4], 0.04, 0.04, 0.86, 0x6e4c31, x, 0.43, z),
    ),
  );
  box(sets[4], 0.4, 0.02, 0.5, 0xfffdf6, -0.6, 0.96, 0.2);
  const pen = rod(sets[4], 0.02, 0.02, 0.32, 0x1d2433, -0.45, 1.1, 0.25);
  pen.position.set(-0.6, 1.1, 0.2);
  const file = box(sets[4], 0.36, 0.46, 0.05, 0xd4a64a);
  [-0.028, 0.028].forEach((z) =>
    box(file, 0.24, 0.09, 0.008, 0x1d2433, 0, 0.09, z),
  );

  const pop = (o: any, t: number, at: number) =>
    o.scale.setScalar(Math.max(0.001, smoothstep(t, at, at + 0.4)));

  function pose(p: any, x: number, turn: number, sitting: boolean) {
    p.root.position.set(x, 0, 0);
    p.root.rotation.y = turn;
    p.hips.position.y = sitting ? 0.64 : 1;
    p.smile.scale.set(1, 0.5, 1);
    p.arms.forEach((a: any) => {
      a.shoulder.rotation.set(sitting ? -0.5 : 0, 0, 0);
      a.elbow.rotation.set(sitting ? -1 : -0.1, 0, 0);
      a.thumb.visible = false;
    });
    p.legs.forEach((l: any) => {
      l.hip.rotation.x = sitting ? -1.55 : 0;
      l.knee.rotation.x = sitting ? 1.55 : 0;
    });
  }

  // t runs from 0 to 4 seconds inside each scene.
  function play(i: number, t: number) {
    sets.forEach((g, k) => (g.visible = k === i));
    const sitting = i === 0 || i === 1 || i === 3;
    pose(buyer, -1.45, 1.2, sitting);
    pose(agent, 1.45, -1.2, sitting);
    const [bl, br] = [buyer.arms[1], buyer.arms[0]];
    const ar = agent.arms[0];
    const wave = Math.sin(t * 5);
    if (i === 0) {
      bl.shoulder.rotation.x = -0.9 + wave * 0.25;
      br.elbow.rotation.x = -1.2 - wave * 0.3;
      ar.elbow.rotation.x = -0.9 + Math.sin(t * 14) * 0.08;
      icons.forEach((icon, k) => {
        pop(icon, t, 0.4 + k * 0.7);
        icon.position.y = 2.75 + Math.sin(t * 2 + k) * 0.07;
        icon.rotation.y = Math.sin(t + k) * 0.4;
      });
    } else if (i === 1) {
      ar.shoulder.rotation.x = -0.95;
      pins.forEach((p, k) => {
        pop(p, t, 0.3 + k * 0.4);
        p.position.y =
          [2.05, 2.7, 2.15][k] +
          (1 - smoothstep(t, 0.3 + k * 0.4, 0.8 + k * 0.4)) * 0.6;
      });
      pop(chosen, t, 2.3);
      buyer.smile.scale.y = t > 2.4 ? 1 : 0.5;
    } else if (i === 2) {
      const walk = smoothstep(t, 0, 2.2);
      const swing = Math.sin(t * 7) * 0.45 * (1 - smoothstep(t, 1.8, 2.2));
      [buyer, agent].forEach((p, k) => {
        p.root.position.x = lerp(k ? -0.4 : -1.8, k ? 1 : -0.4, walk);
        p.root.rotation.y = lerp(1.2, 0, smoothstep(t, 1.8, 2.4));
        p.legs.forEach(
          (l: any, j: number) => (l.hip.rotation.x = j ? swing : -swing),
        );
        p.arms.forEach(
          (a: any, j: number) => (a.shoulder.rotation.x = j ? -swing : swing),
        );
      });
      const up = smoothstep(t, 2.4, 2.9);
      br.shoulder.rotation.set(-0.5 * up, 0, -0.35 * up);
      br.elbow.rotation.x = -1.9 * up;
      br.thumb.visible = up > 0.5;
      br.thumb.position.set(0, -0.38, 0.11);
      buyer.smile.scale.y = 0.5 + up * 0.8;
    } else if (i === 3) {
      lens.position.x = lerp(-0.6, 0.6, smoothstep(t, 0.3, 3.2));
      ar.shoulder.rotation.x = -1.1;
      ar.elbow.rotation.x = -0.6;
      checks.forEach((c, k) => pop(c, t, 0.8 + k * 0.9));
    } else {
      // Sign (0 to 1.2s), step forward, shake hands, then hand over the file.
      const step = smoothstep(t, 1.1, 1.7);
      const shake = smoothstep(t, 1.6, 1.9) * (1 - smoothstep(t, 2.3, 2.6));
      const give = smoothstep(t, 2.75, 3.25);
      const reach = smoothstep(t, 2.4, 2.75);
      const turn = smoothstep(t, 3.25, 3.8);
      pose(
        buyer,
        lerp(-1.25, -0.62, step),
        lerp(lerp(1.2, Math.PI / 2, step), 0.25, turn),
        false,
      );
      pose(
        agent,
        lerp(1.25, 0.62, step),
        lerp(lerp(-1.2, -Math.PI / 2, step), -0.8, turn),
        false,
      );
      buyer.root.position.z = agent.root.position.z =
        smoothstep(t, 1.1, 1.5) * 1.15;

      const sign = 1 - smoothstep(t, 0.9, 1.2);
      br.shoulder.rotation.x = -0.8 * sign;
      br.elbow.rotation.x = -0.5 * sign + Math.sin(t * 16) * 0.1 * sign;
      pen.visible = sign > 0.5;
      pen.position.x = -0.6 + Math.sin(t * 9) * 0.08;
      pen.rotation.z = -0.4;

      [br, ar].forEach((arm) => {
        arm.shoulder.rotation.x = lerp(
          arm.shoulder.rotation.x,
          -1.3 + Math.sin(t * 14) * 0.1,
          shake,
        );
        arm.shoulder.rotation.z = 0.42 * shake;
      });

      // Both hands: the consultant offers, the buyer receives and keeps hold.
      const hold = (p: any, amount: number) =>
        p.arms.forEach((arm: any, k: number) => {
          arm.shoulder.rotation.x = lerp(arm.shoulder.rotation.x, -0.6, amount);
          arm.shoulder.rotation.z = lerp(
            arm.shoulder.rotation.z,
            k ? -0.22 : 0.22,
            amount,
          );
          arm.elbow.rotation.x = lerp(arm.elbow.rotation.x, -1.1, amount);
        });
      hold(agent, reach * (1 - smoothstep(t, 3.25, 3.6)));
      hold(buyer, reach);

      const hand = (p: any, k: number) => {
        p.root.updateMatrixWorld(true);
        return p.arms[k].elbow.localToWorld(new THREE.Vector3(0, -0.4, 0));
      };
      const both = (p: any) => hand(p, 0).lerp(hand(p, 1), 0.5);
      // Carried at her side first, then passed from her hands into his.
      const from = hand(agent, 1).lerp(both(agent), reach);
      file.position.copy(from.lerp(both(buyer), give));
      file.position.y += 0.12;
      file.rotation.y = lerp(
        agent.root.rotation.y,
        buyer.root.rotation.y,
        give,
      );
      if (t > 1.7) buyer.smile.scale.y = agent.smile.scale.y = 1.3;
    }
  }

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.zoom = Math.min(1.2, camera.aspect / 1.4);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let shown = -1;
  let since = 0;

  return {
    // step is 0 to 4 from the scroll position, or null to play the 20 second loop.
    render(step: number | null) {
      const now = performance.now() / 1000;
      let i: number, t: number, opacity: number;
      if (still) [i, t, opacity] = [4, 3.5, 1];
      else if (step === null) {
        i = Math.floor(now / 4) % 5;
        t = now % 4;
        opacity = smoothstep(Math.min(t, 4 - t), 0, 0.35);
      } else {
        i = Math.round(step);
        if (i !== shown) since = now;
        shown = i;
        t = Math.min(now - since, 4);
        opacity = 1 - smoothstep(Math.abs(step - i), 0.3, 0.5);
      }
      play(i, t);
      renderer.domElement.style.opacity = String(opacity);
      renderer.render(scene, camera);
    },
    dispose() {
      observer.disconnect();
      scene.traverse((o: any) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
      });
      mats.forEach((m) => m.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

export default function OurProcess() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const section = sectionRef.current;
    const pin = pinRef.current;
    const track = trackRef.current;
    if (!section || !pin || !track) return;

    let target = 1;
    let current = 1;
    let pinned = false;

    const media = gsap.matchMedia();
    media.add(
      "(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)",
      () => {
        section.dataset.pinned = "true";
        pinned = true;
        target = current = 0;
        ScrollTrigger.create({
          trigger: pin,
          start: "top top",
          end: () => `+=${window.innerHeight * LAST}`,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            target = self.progress;
          },
        });
        return () => {
          delete section.dataset.pinned;
          pinned = false;
          target = current = 1;
          track.style.transform = "";
        };
      },
    );

    const story = sceneRef.current ? buildStory(sceneRef.current) : null;
    if (!story) setWebglUnavailable(true);

    // One smoothed value drives both the steps and the construction, so they never drift apart.
    const tick = (_time: number, delta: number) => {
      current = THREE.MathUtils.damp(
        current,
        target,
        6,
        Math.min(delta / 1000, 0.05),
      );
      if (pinned) {
        const items = track.children as HTMLCollectionOf<HTMLElement>;
        // Measured from the real items, so the current step always lands at the left edge.
        const distance = items[LAST].offsetLeft - items[0].offsetLeft;
        track.style.transform = `translate3d(${-current * distance}px,0,0)`;
      }
      setActive(Math.round(current * LAST));
      story?.render(pinned ? current * LAST : null);
    };
    gsap.ticker.add(tick);
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tick);
      media.revert();
      story?.dispose();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="our-process-heading"
      className="group relative w-full bg-background"
    >
      <div
        ref={pinRef}
        className="flex flex-col gap-10 px-[var(--spacing-gutter)] py-12 group-data-[pinned=true]:h-svh group-data-[pinned=true]:gap-6 group-data-[pinned=true]:pb-12 group-data-[pinned=true]:pt-24"
      >
        <p className="mb-12  shrink-0 text-center text-body font-body uppercase tracking-[0.16em] text-navy">
          Our Process
        </p>
        <header className="flex shrink-0 flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <h2
            id="our-process-heading"
            className="max-w-[18ch] font-heading text-[clamp(2.25rem,min(4vw,7vh),4.25rem)] leading-[1.05] tracking-[-0.05em] text-navy"
          >
            A Clear Path to Your Next Property
          </h2>
          <p className="max-w-md text-base leading-[1.7] text-muted">
            From understanding your needs to completing the purchase, we guide
            you through every step with clarity and confidence.
          </p>
        </header>

        <div className="grid min-h-0 flex-1 gap-8 group-data-[pinned=true]:grid-rows-[minmax(0,1fr)] lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div className="relative aspect-video w-full min-w-0 self-center">
            <div
              ref={sceneRef}
              aria-hidden="true"
              className="absolute inset-0"
            />
            {webglUnavailable && (
              <p className="text-muted">
                3D view is unavailable in this browser
              </p>
            )}
          </div>

          <div className="flex min-h-0 min-w-0 snap-x snap-mandatory items-center overflow-x-auto group-data-[pinned=true]:overflow-hidden">
            <ol ref={trackRef} className="flex w-full">
              {steps.map((step, i) => (
                <li
                  key={step.title}
                  aria-current={i === active ? "step" : undefined}
                  className="w-[62%] shrink-0 snap-start"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 400 100"
                    preserveAspectRatio="none"
                    className="block h-28 w-full overflow-visible"
                  >
                    <path
                      d={`M0 70 C50 70 60 62 90 70 C130 70 160 ${peaks[i]} 200 ${peaks[i]} C240 ${peaks[i]} 270 70 310 70 C340 62 360 70 400 70`}
                      fill="none"
                      stroke="#D4A64A"
                      strokeWidth="2.5"
                      strokeDasharray="2 7"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                  <div className="-mt-[2.1rem] border-l border-[#D4A64A] pb-2 pl-5 pr-8 pt-14">
                    <span className="text-sm text-muted">{`0${i + 1}`}</span>
                    <h3 className="mt-2 max-w-[16ch] font-heading text-[clamp(1.5rem,min(2.4vw,4.2vh),2.25rem)] leading-[1.15] tracking-[-0.04em] text-navy">
                      {step.title}
                    </h3>
                    <p className="mt-3 max-w-[36ch] text-base leading-[1.7] text-muted">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
