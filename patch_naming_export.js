import fs from 'fs';

let content = fs.readFileSync('interactable.js', 'utf8');

// 1. Nail naming logic
let additionNail = `
        let mesh;
        this.nailCount = this.nailCount || 0;
        
        if (itemType === 'nail') {
            this.nailCount++;
            const pointName = "S" + this.nailCount;
            const geo = new THREE.CylinderGeometry(0.05, 0.05, 0.1, 8);
            const mat = new THREE.MeshLambertMaterial({ color: 0xff0000 });
            mesh = new THREE.Mesh(geo, mat);
            mesh.position.copy(position);
            mesh.position.y += 0.05; // half height
            mesh.userData.pointName = pointName;
            
            // Add a text sprite for point name
            const canvas = document.createElement('canvas');
            canvas.width = 256; canvas.height = 128;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = 'white';
            ctx.font = 'bold 60px Arial';
            ctx.fillText(pointName, 10, 80);
            const tex = new THREE.CanvasTexture(canvas);
            const spriteMat = new THREE.SpriteMaterial({ map: tex });
            const sprite = new THREE.Sprite(spriteMat);
            sprite.scale.set(0.5, 0.25, 1);
            sprite.position.y = 0.2;
            mesh.add(sprite);
        }
`;

content = content.replace(
    /let mesh;\s*if \(itemType === 'nail'\) {[^}]*mesh\.position\.y \+= 0\.05; \/\/ half height\s*}/s,
    additionNail
);

// 2. Station placement logic to get name from nail
let additionStation = `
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
`;

content = content.replace(
    /let nearestNail = null;[^]*?mesh\.position\.copy\(position\);\s*}/,
    additionStation
);


// 3. Update export CSV format
// Format required: h_aparat;punct_statie;punct_vizat;hz;v;L;h_prisma
// We assume h_aparat = 1.6, h_prisma = 2.0 for simplicity unless we make them dynamic.

let exportLogic = `
                                let csvContent = "data:text/csv;charset=utf-8,";
                                csvContent += "h_aparat;punct_statie;punct_vizat;hz;v;L;h_prisma\\n";
                                
                                const stName = obj.userData.stationName || "Unknown";
                                const h_aparat = "1.600";
                                
                                measurements.forEach(row => {
                                    // row.distance is L
                                    csvContent += \`\${h_aparat};\${stName};\${row.pointId};\${row.hz};\${row.v};\${row.distance};\${row.h_prisma}\\n\`;
                                });
`;

content = content.replace(
    /let csvContent = "data:text\/csv;charset=utf-8,";[^]*?}\);/s,
    exportLogic
);

fs.writeFileSync('interactable.js', content);
