import * as THREE from './three.module.js';

const canvas = document.getElementById('scene');
try {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.z = 8;

  const shape = new THREE.Group();
  shape.add(new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.2, 1),
    new THREE.MeshBasicMaterial({ color: 0x7c6cff, wireframe: true, transparent: true, opacity: 0.55 })));
  shape.add(new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.8, 0.22, 100, 14),
    new THREE.MeshNormalMaterial()));
  scene.add(shape);

  const points = new Float32Array(900).map(() => (Math.random() - 0.5) * 22);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(points, 3));
  const stars = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x22d3ee, size: 0.04 }));
  scene.add(stars);

  let mx = 0, my = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const wide = w > 760;
    shape.position.set(wide ? 3 : 0.8, wide ? 0 : 2.3, 0);
    shape.scale.setScalar(wide ? 1 : 0.4);
    renderer.render(scene, camera);
  }
  addEventListener('resize', resize);
  resize();

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    renderer.setAnimationLoop((t) => {
      shape.rotation.x = t * 0.0002 + my * 0.6;
      shape.rotation.y = t * 0.0003 + mx * 0.6;
      stars.rotation.y = t * 0.00002;
      renderer.render(scene, camera);
    });
  }
} catch (e) {
  canvas.remove(); // no WebGL: the page still works
}
