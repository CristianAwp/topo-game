import fs from 'fs';

let content = fs.readFileSync('interactable.js', 'utf8');

// I need to be careful with the replacement. Prism originally had:
// geo.add(prism);
// mesh = geo;
// mesh.position.copy(position);
// }

// Let's just use string replace carefully

content = content.replace(
    `geo.add(prism);
            mesh = geo;
            mesh.position.copy(position);
        }`,
    `geo.add(prism);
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
                mesh.position.set(nearestNail.position.x, nearestNail.position.y, nearestNail.position.z);
                mesh.userData.pointName = nearestNail.userData.pointName;
            } else {
                mesh.position.copy(position);
                mesh.userData.pointName = "Unknown";
            }
        }`
);

fs.writeFileSync('interactable.js', content);
