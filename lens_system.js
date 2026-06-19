import * as THREE from 'three';

export class LensSystem {
    constructor(camera, playerControls) {
        this.camera = camera;
        this.playerControls = playerControls;
        this.ui = document.getElementById('lens-ui');
        this.btnMeasure = document.getElementById('btn-measure');
        this.btnLeave = document.getElementById('btn-leave-lens');
        this.dataDisplay = document.getElementById('measurement-data');

        this.isActive = false;
        this.activeInstrument = null;
        this.originalFov = camera.fov;
        
        this.raycaster = new THREE.Raycaster();

        this.setupListeners();
    }

    setupListeners() {
        this.btnLeave.addEventListener('click', () => this.stop());
        this.btnMeasure.addEventListener('click', () => this.measure());

        // We want to lock pointer again so user can look around through lens
        this.ui.addEventListener('click', (e) => {
            if (e.target === this.ui) {
                this.playerControls.lock();
            }
        });
    }

    start(instrument) {
        this.activeInstrument = instrument;
        this.isActive = true;
        
        // Show Lens UI
        this.ui.classList.remove('hidden');
        document.getElementById('inventory').classList.add('hidden');
        this.dataDisplay.innerText = "Aim at prism and click Measure";

        // Zoom camera (lower FOV)
        this.camera.fov = 15;
        this.camera.updateProjectionMatrix();

        // Lock pointer for aiming
        this.playerControls.lock();
    }

    stop() {
        this.isActive = false;
        this.activeInstrument = null;
        
        // Hide Lens UI
        this.ui.classList.add('hidden');
        document.getElementById('inventory').classList.remove('hidden');

        // Restore camera
        this.camera.fov = this.originalFov;
        this.camera.updateProjectionMatrix();
        
        // Player controls remain locked for normal movement
        this.playerControls.lock();
    }

    measure() {
        if (!this.activeInstrument) return;

        // Unlock to interact with UI safely, but keep lens view
        this.playerControls.unlock();

        // Raycast from exact center
        this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
        
        // Find ALL interacts (need to find prisms)
        // Find scene reliably
        let scene = this.camera;
        while(scene.parent) scene = scene.parent;
        const intersects = this.raycaster.intersectObjects(scene.children, true);

        let prismHit = null;
        for (let i = 0; i < intersects.length; i++) {
            let obj = intersects[i].object;
            while(obj.parent && obj.parent.type === 'Group') obj = obj.parent;
            
            if (obj.userData.type === 'prism' || obj.userData.type === 'rod') {
                prismHit = obj;
                break;
            } else if (obj.userData.isEnvironment) {
                // Blocked by environment
                break;
            }
        }

        if (!prismHit) {
            this.dataDisplay.innerText = "Error: No prism in sight!";
            return;
        }

        // Calculate Distance
        const p1 = this.activeInstrument.position;
        const p2 = prismHit.position;
        
        let distance = p1.distanceTo(p2);
        
        // Add artificial error (e.g., +/- 5mm)
        distance += (Math.random() - 0.5) * 0.01;

        // Calculate Angle (Centesimal Gons 0-400)
        // Angle in XZ plane relative to North (negative Z)
        const dx = p2.x - p1.x;
        const dz = p2.z - p1.z;
        
        // Math.atan2(dx, dz) gives angle from Z axis. 
        // We want North (-Z) to be 0.
        let angleRad = Math.atan2(dx, -dz);
        if (angleRad < 0) angleRad += 2 * Math.PI;

        // Convert Rad to Gons (400 gons = 2 PI rad)
        let angleGons = angleRad * (200 / Math.PI);
        
        // Add instrumental/human error to angle (+/- 0.0050 gons)
        angleGons += (Math.random() - 0.5) * 0.0100;
        if (angleGons < 0) angleGons += 400;
        if (angleGons >= 400) angleGons -= 400;

        // Zenith angle (vertical)
        const dy = p2.y - p1.y;
        const distXZ = Math.sqrt(dx*dx + dz*dz);
        let zenithRad = Math.atan2(distXZ, dy); // 0 is straight up
        let zenithGons = zenithRad * (200 / Math.PI);
        zenithGons += (Math.random() - 0.5) * 0.0100;

        // Format output
        const dStr = distance.toFixed(3);
        const aStr = angleGons.toFixed(4);
        const zStr = zenithGons.toFixed(4);

        this.dataDisplay.innerHTML = `Dist: ${dStr}m<br>Hz: ${aStr}g<br>V: ${zStr}g`;

        // Store measurement in instrument
        
        // Identify target name and height
        const targetName = prismHit.userData.pointName || ("P" + (this.activeInstrument.userData.measurements.length + 1));
        const h_prisma = prismHit.userData.type === 'rod' ? "0.000" : "2.000";

        this.activeInstrument.userData.measurements.push({
            pointId: targetName,
            distance: dStr,
            hz: aStr,
            v: zStr,
            h_prisma: h_prisma
        });

    }
}
