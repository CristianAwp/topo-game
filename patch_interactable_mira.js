import fs from 'fs';

let content = fs.readFileSync('interactable.js', 'utf8');

// Inside placeItem
const addition = `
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
            mesh.position.copy(position);
            mesh.position.y += 2; // half height of 4m rod
            mesh.userData.pointName = "Unknown";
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

            mesh.position.copy(position);
            mesh.userData.isLeveled = false;
            mesh.userData.bubbleX = (Math.random() - 0.5) * 80;
            mesh.userData.bubbleY = (Math.random() - 0.5) * 80;
            mesh.userData.measurements = [];
        }
`;

content = content.replace(
    "else if (itemType === 'station' || itemType === 'theodolite') {",
    addition + "\n        else if (itemType === 'station' || itemType === 'theodolite') {"
);

fs.writeFileSync('interactable.js', content);
