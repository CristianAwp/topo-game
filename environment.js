import * as THREE from 'three';
import { createNoise2D } from 'simplex-noise';

export class Environment {
    constructor(scene) {
        this.scene = scene;
        this.terrainMesh = null;
        this.buildings = [];
        this.noise2D = createNoise2D();
        this.quality = 'low'; // 'low' or 'high'
        
        this.setupLighting();
        this.createSkybox();
        this.generateTerrain();
        this.generateCity();
    }

    setupLighting() {
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6); // Soft white light
        this.scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(100, 200, 50);
        dirLight.castShadow = true;
        dirLight.shadow.camera.top = 200;
        dirLight.shadow.camera.bottom = -200;
        dirLight.shadow.camera.left = -200;
        dirLight.shadow.camera.right = 200;
        dirLight.shadow.mapSize.width = 2048;
        dirLight.shadow.mapSize.height = 2048;
        this.scene.add(dirLight);
    }

    createSkybox() {
        this.scene.background = new THREE.Color(0x87CEEB); // Sky blue
        this.scene.fog = new THREE.FogExp2(0x87CEEB, 0.002);
    }

    generateTerrain() {
        if (this.terrainMesh) {
            this.scene.remove(this.terrainMesh);
            this.terrainMesh.geometry.dispose();
            this.terrainMesh.material.dispose();
        }

        const size = 500;
        const segments = this.quality === 'low' ? 50 : 200;
        
        const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
        geometry.rotateX(-Math.PI / 2);

        const vertices = geometry.attributes.position.array;
        for (let i = 0; i < vertices.length; i += 3) {
            const x = vertices[i];
            const z = vertices[i + 2];
            
            // Generate hills and valleys
            let y = this.noise2D(x * 0.01, z * 0.01) * 15;
            y += this.noise2D(x * 0.05, z * 0.05) * 3; // add details
            
            // Flatten a bit in the center for the city
            const distFromCenter = Math.sqrt(x*x + z*z);
            if (distFromCenter < 120) {
                y *= (distFromCenter / 120); // fade out noise towards center
            }

            vertices[i + 1] = y;
        }

        geometry.computeVertexNormals();

        const material = new THREE.MeshLambertMaterial({ 
            color: 0x55aa55,
            flatShading: this.quality === 'low',
            wireframe: false
        });

        this.terrainMesh = new THREE.Mesh(geometry, material);
        this.terrainMesh.receiveShadow = true;
        this.terrainMesh.userData.isEnvironment = true;
        this.scene.add(this.terrainMesh);
    }

    generateCity() {
        // Clear old buildings
        this.buildings.forEach(b => {
            this.scene.remove(b);
            b.geometry.dispose();
            b.material.dispose();
        });
        this.buildings = [];

        const citySize = 100;
        const buildingMaterial = new THREE.MeshLambertMaterial({ color: 0xcccccc });

        for (let i = 0; i < 20; i++) {
            const width = 5 + Math.random() * 10;
            const depth = 5 + Math.random() * 10;
            const height = 10 + Math.random() * 30;

            const geometry = new THREE.BoxGeometry(width, height, depth);
            const mesh = new THREE.Mesh(geometry, buildingMaterial);

            const x = (Math.random() - 0.5) * citySize;
            const z = (Math.random() - 0.5) * citySize;
            
            // Place building on terrain (approximately y=0 in center)
            mesh.position.set(x, height / 2, z);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            mesh.userData.isEnvironment = true;

            this.scene.add(mesh);
            this.buildings.push(mesh);
        }
    }

    setQuality(quality) {
        if (this.quality !== quality) {
            this.quality = quality;
            this.generateTerrain();
            console.log(`Graphics quality set to ${quality}`);
        }
    }
}
