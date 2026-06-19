import * as THREE from 'three';
import { Environment } from './environment.js';
import { Player } from './player.js';
import { Inventory } from './inventory.js';
import { InteractableSystem } from './interactable.js';

// Setup Scene, Camera, Renderer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// Setup Environment
const env = new Environment(scene);

// Graphics Settings UI
document.getElementById('btn-low').addEventListener('click', () => env.setQuality('low'));
document.getElementById('btn-high').addEventListener('click', () => env.setQuality('high'));

// Setup Player & Inventory
camera.parent = scene; // quick hack for lens system to access scene
const player = new Player(camera, scene, document.body);
const inventory = new Inventory();
const interactableSystem = new InteractableSystem(scene, camera, inventory);

const clock = new THREE.Clock();

function getTerrainHeight(x, z) {
    if (!env || !env.noise2D) return 0;
    const distFromCenter = Math.sqrt(x*x + z*z);
    
    let y = env.noise2D(x * 0.01, z * 0.01) * 15;
    y += env.noise2D(x * 0.05, z * 0.05) * 3;
    
    if (distFromCenter < 50) {
        y *= (distFromCenter / 50);
    }
    return y;
}

// Render loop
function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    player.update(delta, getTerrainHeight);
    renderer.render(scene, camera);
}
animate();

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
