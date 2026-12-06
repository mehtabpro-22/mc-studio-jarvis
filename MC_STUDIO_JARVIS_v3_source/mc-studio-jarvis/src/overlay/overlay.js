const THREE = require('three');

const canvas = document.getElementById('robot');
const hud = document.getElementById('hud');

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setSize(260, 260);
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
camera.position.set(0, 0.4, 5.2);

// --- Lighting: cyan/electric-blue cyberpunk rim light ---
scene.add(new THREE.AmbientLight(0x1a2a3a, 1.2));
const rim = new THREE.PointLight(0x00eaff, 3.5, 12);
rim.position.set(2, 2, 3);
scene.add(rim);
const rim2 = new THREE.PointLight(0x2255ff, 2, 12);
rim2.position.set(-2, -1, 2);
scene.add(rim2);

const robot = new THREE.Group();
scene.add(robot);

const glow = (color, intensity = 1) => new THREE.MeshStandardMaterial({
  color, emissive: color, emissiveIntensity: intensity, metalness: 0.6, roughness: 0.25
});

// --- Head: faceted dome instead of a flat box ---
const headGeo = new THREE.IcosahedronGeometry(0.75, 2);
const head = new THREE.Mesh(headGeo, new THREE.MeshStandardMaterial({
  color: 0x0a1218, metalness: 0.85, roughness: 0.2,
  wireframe: false
}));
robot.add(head);

// wireframe overlay for a "projected hologram" look
const wire = new THREE.Mesh(headGeo, new THREE.MeshBasicMaterial({ color: 0x00eaff, wireframe: true, transparent: true, opacity: 0.35 }));
wire.scale.setScalar(1.015);
robot.add(wire);

// --- Eyes: two glowing cyan orbs ---
const eyeGeo = new THREE.SphereGeometry(0.11, 24, 24);
const eyeMat = glow(0x00f7ff, 2.2);
const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
leftEye.position.set(-0.28, 0.05, 0.62);
const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
rightEye.position.set(0.28, 0.05, 0.62);
robot.add(leftEye, rightEye);

// --- Core: pulsing energy sphere inside the chest/collar ring ---
const coreGeo = new THREE.SphereGeometry(0.22, 32, 32);
const coreMat = glow(0x59e8ff, 1.8);
const core = new THREE.Mesh(coreGeo, coreMat);
core.position.set(0, -1.05, 0);
robot.add(core);

const ring = new THREE.Mesh(
  new THREE.TorusGeometry(0.42, 0.015, 8, 64),
  new THREE.MeshBasicMaterial({ color: 0x2bd9ff, transparent: true, opacity: 0.8 })
);
ring.position.copy(core.position);
ring.rotation.x = Math.PI / 2.3;
robot.add(ring);

// --- Floating particle motes around the robot ---
const particleCount = 60;
const particleGeo = new THREE.BufferGeometry();
const positions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  const r = 1.1 + Math.random() * 0.6;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.random() * Math.PI;
  positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  positions[i * 3 + 1] = r * Math.cos(phi) * 0.6;
  positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
}
particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particles = new THREE.Points(particleGeo, new THREE.PointsMaterial({ color: 0x66f0ff, size: 0.02, transparent: true, opacity: 0.6 }));
scene.add(particles);

let speakLevel = 0;
let targetSpeakLevel = 0;
let listening = false;

function setHud(text) { hud.textContent = text; }

window.__require = require;
if (window.mcs) {
  window.mcs.onVoicePartial((t) => setHud(t.toUpperCase() || 'LISTENING...'));
  window.mcs.onVoiceFinal((t) => setHud('YOU: ' + t));
  window.mcs.onJarvisSpeak((reply) => {
    setHud('JARVIS');
    targetSpeakLevel = 1;
    // simple envelope: speak for a duration proportional to reply length
    const duration = Math.min(6000, 800 + reply.length * 35);
    setTimeout(() => { targetSpeakLevel = 0; setHud('LISTENING...'); }, duration);
  });
}

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  // idle float + slow head bob
  robot.position.y = Math.sin(t * 1.2) * 0.05;
  robot.rotation.y = Math.sin(t * 0.5) * 0.25;
  wire.rotation.y -= 0.002;
  wire.rotation.x = Math.sin(t * 0.3) * 0.05;
  particles.rotation.y += 0.0015;

  // speech-reactive pulse on eyes + core
  speakLevel += (targetSpeakLevel - speakLevel) * 0.1;
  const pulse = 1 + Math.sin(t * 14) * 0.5 * speakLevel;
  core.scale.setScalar(0.9 + 0.3 * pulse * (0.3 + speakLevel));
  eyeMat.emissiveIntensity = 1.8 + speakLevel * 2.2 * (0.6 + 0.4 * Math.sin(t * 16));
  ring.scale.setScalar(1 + speakLevel * 0.15 * Math.sin(t * 10));

  renderer.render(scene, camera);
}
animate();

// start listening automatically once overlay is up
if (window.mcs) window.mcs.startVoice();
