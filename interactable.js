import * as THREE from 'three';

export class InteractableSystem {
    constructor(scene, camera, inventory) {
        this.scene = scene;
        this.camera = camera;
        this.inventory = inventory;
        this.raycaster = new THREE.Raycaster();
        
        this.items = []; // Placed items

        this.setupPlacementListener();
    }

    setupInteractionListener(levelingMinigame, lensSystem) {

        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyR' || e.code === 'Delete' || e.code === 'Backspace') {
                if (document.pointerLockElement !== document.body) return;

                this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
                const intersects = this.raycaster.intersectObjects(this.scene.children, true);
                
                if (intersects.length > 0) {
                    let obj = null;
                    for (let i = 0; i < intersects.length; i++) {
                        if (intersects[i].distance > 5) break;
                        
                        let current = intersects[i].object;
                        while(current && current.type !== 'Scene') {
                            if (current.userData && current.userData.isInteractable) {
                                obj = current;
                                break;
                            }
                            current = current.parent;
                        }
                        if (obj) break;
                    }

                    if (obj) {
                        this.scene.remove(obj);
                        const index = this.items.indexOf(obj);
                        if (index > -1) {
                            this.items.splice(index, 1);
                        }
                        console.log("Removed item", obj.userData.type);
                    }
                }
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyE') {
                if (document.pointerLockElement !== document.body) return;

                this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
                const intersects = this.raycaster.intersectObjects(this.scene.children, true);
                if(intersects.length > 0) { console.log('Hit:', intersects[0].object); }
                
                
                
                if (intersects.length > 0) {
                    let obj = null;
                    // Find the closest interactable object in the ray path within 5m
                    for (let i = 0; i < intersects.length; i++) {
                        if (intersects[i].distance > 5) break;
                        
                        let current = intersects[i].object;
                        while(current && current.type !== 'Scene') {
                            if (current.userData && current.userData.isInteractable) {
                                obj = current;
                                break;
                            }
                            current = current.parent;
                        }
                        if (obj) break;
                    }

                    if (obj) {


                        const type = obj.userData.type;
                        if ((type === 'station' || type === 'theodolite' || type === 'level')) {
                            // If USB is equipped, handle data export later
                            
                            if (this.inventory.getActiveItem() === 'usb') {
                                console.log("Exporting data...");
                                const measurements = obj.userData.measurements;
                                if (!measurements || measurements.length === 0) {
                                    alert("No data to export!");
                                    return;
                                }

                                
                                let csvContent = "data:text/csv;charset=utf-8,";
                                csvContent += "h_aparat;punct_statie;punct_vizat;hz;v;L;h_prisma\n";
                                
                                const stName = obj.userData.stationName || "Unknown";
                                const h_aparat = obj.userData.h_aparat || "1.600";
                                
                                measurements.forEach(row => {
                                    // row.distance is L
                                    csvContent += `${h_aparat};${stName};${row.pointId};${row.hz};${row.v};${row.distance};${row.h_prisma}\n`;
                                });


                                const encodedUri = encodeURI(csvContent);
                                const link = document.createElement("a");
                                link.setAttribute("href", encodedUri);
                                link.setAttribute("download", "topo_measurements.csv");
                                document.body.appendChild(link);
                                
                                // Unlock pointer temporarily to allow download to process properly in some browsers
                                document.exitPointerLock();
                                link.click();
                                document.body.removeChild(link);
                                return;
                            }


                            if (!obj.userData.isLeveled) {
                                levelingMinigame.start(obj);
                            } else {
                                lensSystem.start(obj);
                            }
                        }
                    }
                }
            }
        });
    }


    setupPlacementListener() {
        document.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return; // Left click only
            
            // If pointer lock is not active, don't allow placement
            if (document.pointerLockElement !== document.body) return;

            const activeItem = this.inventory.getActiveItem();
            if (!activeItem || activeItem === 'usb') return; // Can't place USB

            this.raycastAndPlace(activeItem);
        });
    }

    raycastAndPlace(itemType) {
        // Raycast from center of screen
        this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);

        // Find intersection with terrain and buildings
        const intersects = this.raycaster.intersectObjects(this.scene.children, false);
        
        let targetPoint = null;
        for (let i = 0; i < intersects.length; i++) {
            // Ignore placed items for terrain snapping, we only want environment
            if (intersects[i].object.userData.isEnvironment) {
                targetPoint = intersects[i].point;
                break;
            }
        }

        // If no direct environment hit, fallback to first hit
        if (!targetPoint && intersects.length > 0) {
             targetPoint = intersects[0].point;
        }

        // Limit placement distance
        if (targetPoint && targetPoint.distanceTo(this.camera.position) < 10) {
            this.placeItem(itemType, targetPoint);
        }
    }

    placeItem(itemType, position) {
        let mesh;
        
        if (itemType === 'nail') {
            // Small cylinder
            const geo = new THREE.CylinderGeometry(0.05, 0.05, 0.1, 8);
            const mat = new THREE.MeshLambertMaterial({ color: 0xff0000 });
            mesh = new THREE.Mesh(geo, mat);
            mesh.position.copy(position);
            mesh.position.y += 0.05; // half height
        } 
        else if (itemType === 'prism') {
            // Rod with a diamond/box on top
            const geo = new THREE.Group();
            
            const rodGeo = new THREE.CylinderGeometry(0.02, 0.02, 2, 8);
            const rodMat = new THREE.MeshLambertMaterial({ color: 0xcccccc });
            const rod = new THREE.Mesh(rodGeo, rodMat);
            rod.position.y = 1;
            
            const prismGeo = new THREE.OctahedronGeometry(0.15);
            const prismMat = new THREE.MeshLambertMaterial({ color: 0xffff00 });
            const prism = new THREE.Mesh(prismGeo, prismMat);
            prism.position.y = 2; // top of rod
            
            geo.add(rod);
            geo.add(prism);
            mesh = geo;
            
            let nearestNail = null;
            let minDist = 2.0;
            for (const item of this.items) {
                if (item.userData.type === 'nail') {
                    const dist = new THREE.Vector2(item.position.x, item.position.z)
                                    .distanceTo(new THREE.Vector2(position.x, position.z));
                    if (dist < minDist) {
                        minDist = dist;
                        nearestNail = item;
                    }
                }
            }

            if (nearestNail) {
                mesh.position.set(nearestNail.position.x, nearestNail.position.y + 2, nearestNail.position.z);
                mesh.userData.pointName = nearestNail.userData.pointName;
            } else {
                mesh.position.copy(position);
                mesh.position.y += 2; 
                mesh.userData.pointName = "Unknown";
            }

        }
        else if (itemType === 'rod') {
            // Mira: rectangular rod, taller, with some texture mapping to simulate graduations
            const geo = new THREE.BoxGeometry(0.1, 4, 0.05);
            // We can just use a striped canvas texture to simulate the gradations
            const canvas = document.createElement('canvas');
            canvas.width = 16; canvas.height = 512;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = 'white';
            ctx.fillRect(0,0,16,512);
            ctx.fillStyle = 'black';
            ctx.fillStyle = 'red';
            ctx.fillRect(0, 0, 16, 256); // top half red/white stripes
            ctx.fillStyle = 'black';
            // Draw cm gradations roughly
            for(let i=0; i<512; i+=4) {
                ctx.fillRect(0, i, 16, 2);
            }
            const tex = new THREE.CanvasTexture(canvas);
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(1, 10);
            
            const mat = new THREE.MeshLambertMaterial({ map: tex });
            mesh = new THREE.Mesh(geo, mat);
            
            let nearestNail = null;
            let minDist = 2.0;
            for (const item of this.items) {
                if (item.userData.type === 'nail') {
                    const dist = new THREE.Vector2(item.position.x, item.position.z)
                                    .distanceTo(new THREE.Vector2(position.x, position.z));
                    if (dist < minDist) {
                        minDist = dist;
                        nearestNail = item;
                    }
                }
            }

            if (nearestNail) {
                mesh.position.set(nearestNail.position.x, nearestNail.position.y + 2, nearestNail.position.z);
                mesh.userData.pointName = nearestNail.userData.pointName;
            } else {
                mesh.position.copy(position);
                mesh.position.y += 2; 
                mesh.userData.pointName = "Unknown";
            }

        }
        else if (itemType === 'level') {
            // Nivela - similar to theodolite but green and horizontal only
            mesh = new THREE.Group();
            const mat = new THREE.MeshLambertMaterial({ color: 0x00ff00 });
            for(let i=0; i<3; i++) {
                const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5), new THREE.MeshLambertMaterial({color: 0x888888}));
                const angle = (i * Math.PI * 2) / 3;
                leg.position.set(Math.cos(angle)*0.3, 0.75, Math.sin(angle)*0.3);
                leg.rotation.x = -Math.cos(angle)*0.2;
                leg.rotation.z = Math.sin(angle)*0.2;
                mesh.add(leg);
            }
            const body = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.4), mat);
            body.position.y = 1.6;
            mesh.add(body);
            const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.5), new THREE.MeshLambertMaterial({color: 0x222222}));
            lens.rotation.x = Math.PI / 2;
            lens.position.set(0, 1.6, 0);
            mesh.add(lens);

            
            // Snap to nearest nail if close enough
            let nearestNail = null;
            let minDist = 2.0;
            for (const item of this.items) {
                if (item.userData.type === 'nail') {
                    const dist = new THREE.Vector2(item.position.x, item.position.z)
                                    .distanceTo(new THREE.Vector2(position.x, position.z));
                    if (dist < minDist) {
                        minDist = dist;
                        nearestNail = item;
                    }
                }
            }

            if (nearestNail) {
                mesh.position.set(nearestNail.position.x, nearestNail.position.y, nearestNail.position.z);
                mesh.userData.stationName = nearestNail.userData.pointName;
            } else {
                mesh.position.copy(position);
                mesh.userData.stationName = "Free Station";
            }
            
            document.exitPointerLock();
            let hInput = prompt("Introdu inaltimea aparatului (h_aparat) in metri:", "1.600");
            if (!hInput || isNaN(parseFloat(hInput))) {
                hInput = "1.600";
            } else {
                hInput = parseFloat(hInput).toFixed(3);
            }
            mesh.userData.h_aparat = hInput;

            mesh.userData.isLeveled = false;
            mesh.userData.bubbleX = (Math.random() - 0.5) * 80;
            mesh.userData.bubbleY = (Math.random() - 0.5) * 80;
            mesh.userData.measurements = [];
        }

        else if (itemType === 'station' || itemType === 'theodolite') {
            // Tripod base
            mesh = new THREE.Group();

            const mat = new THREE.MeshLambertMaterial({ color: itemType === 'station' ? 0xffaa00 : 0x00aaff });
            
            // Tripod legs (simplified)
            for(let i=0; i<3; i++) {
                const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5), new THREE.MeshLambertMaterial({color: 0x888888}));
                const angle = (i * Math.PI * 2) / 3;
                leg.position.set(Math.cos(angle)*0.3, 0.75, Math.sin(angle)*0.3);
                leg.rotation.x = -Math.cos(angle)*0.2;
                leg.rotation.z = Math.sin(angle)*0.2;
                mesh.add(leg);
            }

            // Body
            const body = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.3), mat);
            body.position.y = 1.6;
            mesh.add(body);

            // Lens
            const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.4), new THREE.MeshLambertMaterial({color: 0x222222}));
            lens.rotation.x = Math.PI / 2;
            lens.position.set(0, 1.6, 0.15);
            mesh.add(lens);

            // Snap to nearest nail if close enough
            
            let nearestNail = null;
            let minDist = 2.0;
            for (const item of this.items) {
                if (item.userData.type === 'nail') {
                    const dist = new THREE.Vector2(item.position.x, item.position.z)
                                    .distanceTo(new THREE.Vector2(position.x, position.z));
                    if (dist < minDist) {
                        minDist = dist;
                        nearestNail = item;
                    }
                }
            }

            if (nearestNail) {
                mesh.position.set(nearestNail.position.x, nearestNail.position.y, nearestNail.position.z);
                mesh.userData.stationName = nearestNail.userData.pointName;
            } else {
                mesh.position.copy(position);
                mesh.userData.stationName = "Free Station";
            }
            
            document.exitPointerLock();
            let hInput = prompt("Introdu inaltimea aparatului (h_aparat) in metri:", "1.600");
            if (!hInput || isNaN(parseFloat(hInput))) {
                hInput = "1.600";
            } else {
                hInput = parseFloat(hInput).toFixed(3);
            }
            mesh.userData.h_aparat = hInput;


            mesh.userData.isLeveled = false;
            mesh.userData.bubbleX = (Math.random() - 0.5) * 80;
            mesh.userData.bubbleY = (Math.random() - 0.5) * 80;
            mesh.userData.measurements = [];
        }

        if (mesh) {
            mesh.userData.type = itemType;
            mesh.userData.isInteractable = true;
            this.scene.add(mesh);
            this.items.push(mesh);
            console.log(`Placed ${itemType} at`, position);
        }
    }
}
