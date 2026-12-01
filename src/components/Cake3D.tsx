import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundEngine } from '../utils/soundEngine';

interface Cake3DProps {
  litCandles?: boolean[];
  autoSpin?: boolean;
  interactiveSpin?: boolean;
  size?: 'cover' | 'candles';
}

const CANDLE_COLORS = [
  '#4ebfa5',
  '#e56091',
  '#9170dc',
  '#eab344',
  '#d84b83',
  '#50b993',
  '#8664d4',
];

const MACARON_COLORS = [
  { shell: '#e86898', filling: '#fff2f6' },
  { shell: '#f2b849', filling: '#fff9e6' },
  { shell: '#57c2a2', filling: '#edfcf6' },
  { shell: '#9d7de6', filling: '#f3eeff' },
];

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createCandleStripeTexture(baseHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 64, 128);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 7;
    for (let y = -32; y < 160; y += 26) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(64, y + 26);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createRadialShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 62);
    grad.addColorStop(0, 'rgba(110, 48, 75, 0.36)');
    grad.addColorStop(0.55, 'rgba(110, 48, 75, 0.14)');
    grad.addColorStop(1, 'rgba(110, 48, 75, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Cake3D({
  litCandles,
  autoSpin = true,
  interactiveSpin = true,
  size = 'cover',
}: Cake3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const litRef = useRef<boolean[]>(
    litCandles ?? Array.from({ length: CANDLE_COLORS.length }, () => true),
  );
  const spinVelRef = useRef<number>(0);
  const dragActiveRef = useRef<boolean>(false);
  const lastXRef = useRef<number>(0);

  useEffect(() => {
    litRef.current =
      litCandles ?? Array.from({ length: CANDLE_COLORS.length }, () => true);
  }, [litCandles]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || (size === 'candles' ? 320 : 280);
    const height = container.clientHeight || (size === 'candles' ? 300 : 270);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    if (size === 'candles') {
      camera.position.set(0, 2.25, 5.55);
      camera.lookAt(0, 1.15, 0);
    } else {
      camera.position.set(0, 2.15, 5.75);
      camera.lookAt(0, 1.0, 0);
    }

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // 3-point warm/cool studio lighting (balanced to preserve rich pastel saturation)
    const hemi = new THREE.HemisphereLight('#fff0f5', '#c5a8dc', 0.68);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff5eb', 1.35);
    keyLight.position.set(4.2, 6.5, 4.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#ffc2df', 0.65);
    rimLight.position.set(-4.5, 4.0, -3.5);
    scene.add(rimLight);

    const candleWarmLight = new THREE.PointLight('#ffb74d', 1.1, 6, 1.8);
    candleWarmLight.position.set(0, 2.7, 0.25);
    scene.add(candleWarmLight);

    // Track disposable resources
    const disposables: Array<{ dispose: () => void }> = [envTex];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const cakeRoot = new THREE.Group();
    scene.add(cakeRoot);

    // Soft contact shadow disc
    const shadowTex = track(createRadialShadowTexture());
    const shadowPlane = new THREE.Mesh(
      track(new THREE.CircleGeometry(1.9, 32)),
      track(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.75,
        }),
      ),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.01;
    cakeRoot.add(shadowPlane);

    // 1. Porcelain Cake Stand (LatheGeometry)
    const standPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.86, 0.0),
      new THREE.Vector2(0.82, 0.08),
      new THREE.Vector2(0.32, 0.14),
      new THREE.Vector2(0.24, 0.34),
      new THREE.Vector2(0.28, 0.5),
      new THREE.Vector2(1.48, 0.56),
      new THREE.Vector2(1.52, 0.63),
      new THREE.Vector2(1.46, 0.66),
      new THREE.Vector2(0.0, 0.66),
    ];
    const standGeo = track(new THREE.LatheGeometry(standPts, 48));
    const standMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#f2e3ec',
        roughness: 0.22,
        metalness: 0.06,
        clearcoat: 0.85,
        clearcoatRoughness: 0.14,
      }),
    );
    const standMesh = new THREE.Mesh(standGeo, standMat);
    standMesh.receiveShadow = true;
    standMesh.castShadow = true;
    cakeRoot.add(standMesh);

    // 2. Bottom Rich Lavender Tier
    const bottomTierMat = track(
      new THREE.MeshStandardMaterial({
        color: '#b48ce6',
        roughness: 0.46,
        metalness: 0.02,
      }),
    );
    const bottomTier = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.2, 1.24, 0.82, 48)),
      bottomTierMat,
    );
    bottomTier.position.y = 1.07;
    bottomTier.castShadow = true;
    bottomTier.receiveShadow = true;
    cakeRoot.add(bottomTier);

    // Bottom tier berry-pink glaze cap + 360-degree frosting drips
    const pinkGlazeMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#f584ae',
        roughness: 0.26,
        clearcoat: 0.6,
        clearcoatRoughness: 0.22,
      }),
    );
    const bottomCap = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.22, 1.22, 0.09, 48)),
      pinkGlazeMat,
    );
    bottomCap.position.y = 1.46;
    cakeRoot.add(bottomCap);

    const dripSphereGeo = track(new THREE.SphereGeometry(0.11, 14, 14));
    for (let i = 0; i < 18; i += 1) {
      const angle = (i / 18) * Math.PI * 2;
      const len = 0.12 + (i % 3) * 0.09;
      const drip = new THREE.Mesh(dripSphereGeo, pinkGlazeMat);
      drip.scale.set(0.85, len * 8.2, 0.72);
      drip.position.set(
        Math.cos(angle) * 1.21,
        1.42 - len * 0.5,
        Math.sin(angle) * 1.21,
      );
      drip.rotation.y = -angle;
      cakeRoot.add(drip);
    }

    // 3. Macarons around bottom tier rim
    const macaronGeo = track(new THREE.SphereGeometry(0.16, 18, 14));
    const macFillingGeo = track(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 16));
    const macCount = 10;
    for (let i = 0; i < macCount; i += 1) {
      const ang = (i / macCount) * Math.PI * 2;
      const palette = MACARON_COLORS[i % MACARON_COLORS.length];
      const shellMat = track(
        new THREE.MeshStandardMaterial({ color: palette.shell, roughness: 0.48 }),
      );
      const fillMat = track(
        new THREE.MeshStandardMaterial({ color: palette.filling, roughness: 0.6 }),
      );
      const macGroup = new THREE.Group();
      const bottomShell = new THREE.Mesh(macaronGeo, shellMat);
      bottomShell.scale.set(1, 0.45, 1);
      bottomShell.position.y = -0.035;
      const filling = new THREE.Mesh(macFillingGeo, fillMat);
      const topShell = new THREE.Mesh(macaronGeo, shellMat);
      topShell.scale.set(1, 0.45, 1);
      topShell.position.y = 0.035;
      macGroup.add(bottomShell, filling, topShell);
      macGroup.position.set(Math.cos(ang) * 1.27, 0.79, Math.sin(ang) * 1.27);
      macGroup.rotation.y = -ang;
      macGroup.rotation.z = 0.14;
      cakeRoot.add(macGroup);
    }

    // 4. Top Strawberry-Rose Tier
    const topTierMat = track(
      new THREE.MeshStandardMaterial({
        color: '#f07ca8',
        roughness: 0.45,
        metalness: 0.02,
      }),
    );
    const topTier = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.84, 0.87, 0.68, 48)),
      topTierMat,
    );
    topTier.position.y = 1.84;
    topTier.castShadow = true;
    topTier.receiveShadow = true;
    cakeRoot.add(topTier);

    const whiteCreamMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#fff4f8',
        roughness: 0.24,
        clearcoat: 0.6,
        clearcoatRoughness: 0.2,
      }),
    );
    const topCap = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.86, 0.86, 0.08, 48)),
      whiteCreamMat,
    );
    topCap.position.y = 2.16;
    cakeRoot.add(topCap);

    for (let i = 0; i < 14; i += 1) {
      const angle = (i / 14) * Math.PI * 2 + 0.15;
      const len = 0.1 + (i % 3) * 0.08;
      const drip = new THREE.Mesh(dripSphereGeo, whiteCreamMat);
      drip.scale.set(0.75, len * 7.5, 0.65);
      drip.position.set(
        Math.cos(angle) * 0.85,
        2.12 - len * 0.45,
        Math.sin(angle) * 0.85,
      );
      cakeRoot.add(drip);
    }

    // 5. Pearl Sprinkles
    const pearlGeo = track(new THREE.SphereGeometry(0.042, 10, 10));
    const pearlColors = ['#4fc9ac', '#f6c344', '#8f6de8', '#ffffff', '#e84d88'];
    const pearlMats = pearlColors.map((hex) =>
      track(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.25 })),
    );
    for (let i = 0; i < 20; i += 1) {
      const ang = (i / 20) * Math.PI * 2;
      const isTop = i % 2 === 0;
      const radius = isTop ? 0.87 : 1.24;
      const y = isTop ? 1.7 + (i % 3) * 0.09 : 1.05 + (i % 3) * 0.1;
      const pearl = new THREE.Mesh(pearlGeo, pearlMats[i % pearlMats.length]);
      pearl.position.set(Math.cos(ang) * radius, y, Math.sin(ang) * radius);
      cakeRoot.add(pearl);
    }

    // 6. Sculpted Red Glossy Heart Topper
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0.08);
    heartShape.bezierCurveTo(0, 0.18, -0.17, 0.22, -0.17, 0.08);
    heartShape.bezierCurveTo(-0.17, -0.04, 0, -0.14, 0, -0.2);
    heartShape.bezierCurveTo(0, -0.14, 0.17, -0.04, 0.17, 0.08);
    heartShape.bezierCurveTo(0.17, 0.22, 0, 0.18, 0, 0.08);

    const heartGeo = track(
      new THREE.ExtrudeGeometry(heartShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: 0.03,
        bevelThickness: 0.03,
      }),
    );
    heartGeo.center();
    const heartMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#d81557',
        roughness: 0.15,
        metalness: 0.1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
      }),
    );
    const heartMesh = new THREE.Mesh(heartGeo, heartMat);
    heartMesh.position.set(0, 2.38, 0.28);
    cakeRoot.add(heartMesh);

    // 7. Seven Realistic 3D Candles with Flickering Flames & Smoke Wisps
    const candleBodyGeo = track(new THREE.CylinderGeometry(0.042, 0.042, 0.42, 16));
    const wickGeo = track(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 8));
    const wickMat = track(new THREE.MeshBasicMaterial({ color: '#3b242d' }));

    const flameOuterGeo = track(new THREE.SphereGeometry(0.042, 12, 12));
    flameOuterGeo.scale(0.85, 1.85, 0.85);
    const flameInnerGeo = track(new THREE.SphereGeometry(0.022, 10, 10));
    flameInnerGeo.scale(0.75, 1.5, 0.75);
    const haloGeo = track(new THREE.SphereGeometry(0.11, 12, 12));

    const smokeGeo = track(new THREE.SphereGeometry(0.038, 10, 10));

    interface CandleHandles {
      flameGroup: THREE.Group;
      smokeGroup: THREE.Group;
      smokeProgress: number;
    }
    const candleHandles: CandleHandles[] = [];

    CANDLE_COLORS.forEach((hex, idx) => {
      const ang = ((idx - 3) / 7) * Math.PI * 1.45;
      const rad = 0.48;
      const cx = Math.sin(ang) * rad;
      const cz = -Math.cos(ang) * rad * 0.45 - 0.08;

      const candleGroup = new THREE.Group();
      candleGroup.position.set(cx, 2.2, cz);

      const tex = track(createCandleStripeTexture(hex));
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const bodyMat = track(
        new THREE.MeshStandardMaterial({
          map: tex,
          color: 0xffffff,
          roughness: 0.38,
        }),
      );
      const body = new THREE.Mesh(candleBodyGeo, bodyMat);
      body.position.y = 0.21;
      body.castShadow = true;

      const wick = new THREE.Mesh(wickGeo, wickMat);
      wick.position.y = 0.44;

      const flameGroup = new THREE.Group();
      flameGroup.position.y = 0.51;

      const outerMat = track(
        new THREE.MeshBasicMaterial({ color: '#ff9d2e', transparent: true, opacity: 0.94 }),
      );
      const outerFlame = new THREE.Mesh(flameOuterGeo, outerMat);

      const innerMat = track(
        new THREE.MeshBasicMaterial({ color: '#fffde0' }),
      );
      const innerFlame = new THREE.Mesh(flameInnerGeo, innerMat);
      innerFlame.position.y = -0.015;

      const haloMat = track(
        new THREE.MeshBasicMaterial({
          color: '#ffd07b',
          transparent: true,
          opacity: 0.26,
          depthWrite: false,
        }),
      );
      const halo = new THREE.Mesh(haloGeo, haloMat);

      flameGroup.add(halo, outerFlame, innerFlame);

      const smokeGroup = new THREE.Group();
      smokeGroup.position.y = 0.48;
      smokeGroup.visible = false;
      const smokeMat = track(
        new THREE.MeshBasicMaterial({
          color: '#cfc3c9',
          transparent: true,
          opacity: 0.45,
          depthWrite: false,
        }),
      );
      const puff1 = new THREE.Mesh(smokeGeo, smokeMat);
      const puff2 = new THREE.Mesh(smokeGeo, smokeMat);
      puff2.position.set(0.02, 0.08, 0);
      puff2.scale.setScalar(1.25);
      smokeGroup.add(puff1, puff2);

      candleGroup.add(body, wick, flameGroup, smokeGroup);
      cakeRoot.add(candleGroup);

      candleHandles.push({
        flameGroup,
        smokeGroup,
        smokeProgress: 1,
      });
    });

    // Pointer drag-to-spin handlers
    const domEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      if (!interactiveSpin) return;
      dragActiveRef.current = true;
      lastXRef.current = e.clientX;
      domEl.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!interactiveSpin || !dragActiveRef.current) return;
      const dx = e.clientX - lastXRef.current;
      lastXRef.current = e.clientX;
      cakeRoot.rotation.y += dx * 0.012;
      spinVelRef.current = dx * 0.04;
    };
    const onPointerUp = () => {
      if (!interactiveSpin || !dragActiveRef.current) return;
      dragActiveRef.current = false;
      soundEngine.playClick();
    };

    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('pointercancel', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Continuous render loop (paced cleanly via afterDraw on software WebGL)
    let frameId = 0;
    let disposed = false;
    const startMs = performance.now();
    let lastMs = startMs;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const delta = Math.min((nowMs - lastMs) / 1000, 0.1);
      lastMs = nowMs;
      const elapsed = (nowMs - startMs) / 1000;

      if (!dragActiveRef.current) {
        if (autoSpin) {
          cakeRoot.rotation.y += delta * 0.42;
        }
        cakeRoot.rotation.y += spinVelRef.current * delta * 12;
        spinVelRef.current = THREE.MathUtils.damp(spinVelRef.current, 0, 5, delta);
      }

      // Animate candle flames + warm illumination + smoke wisps
      let litCount = 0;
      candleHandles.forEach((handle, idx) => {
        const isLit = litRef.current[idx] ?? false;
        if (isLit) {
          litCount += 1;
          handle.flameGroup.visible = true;
          handle.smokeGroup.visible = false;
          handle.smokeProgress = 0;
          const flicker = 1 + Math.sin(elapsed * 11 + idx * 1.7) * 0.11;
          const sway = Math.sin(elapsed * 7 + idx * 2.1) * 0.08;
          handle.flameGroup.scale.set(
            1 - (flicker - 1) * 0.35,
            flicker,
            1 - (flicker - 1) * 0.35,
          );
          handle.flameGroup.rotation.z = sway;
        } else {
          handle.flameGroup.visible = false;
          if (handle.smokeProgress < 1) {
            handle.smokeGroup.visible = true;
            handle.smokeProgress = Math.min(1, handle.smokeProgress + delta * 0.85);
            handle.smokeGroup.position.y = 0.48 + handle.smokeProgress * 0.45;
            const s = 1 + handle.smokeProgress * 0.9;
            handle.smokeGroup.scale.setScalar(s);
          } else {
            handle.smokeGroup.visible = false;
          }
        }
      });

      candleWarmLight.intensity =
        litCount > 0
          ? (0.75 + Math.sin(elapsed * 9) * 0.12) * (litCount / candleHandles.length)
          : 0.08;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('pointercancel', onPointerUp);

      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [autoSpin, interactiveSpin, size]);

  return (
    <div
      ref={mountRef}
      data-testid="cake-3d-canvas"
      aria-label="Interactive rotating 3D pastel birthday cake"
      className={`relative select-none ${
        interactiveSpin ? 'cursor-grab active:cursor-grabbing' : ''
      } ${
        size === 'candles'
          ? 'h-[280px] w-[300px] sm:h-[310px] sm:w-[340px]'
          : 'h-[250px] w-[260px] sm:h-[280px] sm:w-[300px]'
      }`}
    />
  );
}
