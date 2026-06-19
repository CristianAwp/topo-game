import fs from 'fs';

let content = fs.readFileSync('interactable.js', 'utf8');

// For prism and rod, we find nearest nail and snap
let snapLogic = `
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
`;

// Replace Prism Logic
content = content.replace(
    /mesh\.position\.copy\(position\);\s*\}\s*else if \(itemType === 'rod'\)/,
    snapLogic + "\n        }\n        else if (itemType === 'rod')"
);

// Replace Rod Logic
content = content.replace(
    /mesh\.position\.copy\(position\);\s*mesh\.position\.y \+= 2; \/\/ half height of 4m rod\s*mesh\.userData\.pointName = "Unknown";\s*\}/,
    snapLogic + "\n        }"
);

fs.writeFileSync('interactable.js', content);
