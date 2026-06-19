import fs from 'fs';

let content = fs.readFileSync('interactable.js', 'utf8');

// I notice two issues from checking the code:
// 1. The snapping logic for "Nivela" is missing, it only applies to 'station' and 'theodolite'. 
// We should also let 'level' snap to nearest nail and get stationName.

// 2. The raycaster for interaction uses `this.scene.children`.
// But when placing items, some items are Groups (like stations, level, prism).
// If `intersects[0].object` is a child of the group, we traverse up:
// `while(obj.parent && obj.parent.type === 'Group') { obj = obj.parent; }`
// But what if the top-level group doesn't have `userData.isInteractable` properly set because we pushed the group, but we also pushed children?
// We set `mesh.userData.isInteractable = true` on the group.
// Also, `this.items` array holds the top-level meshes.
// To fix interaction, let's make sure raycaster intersectObjects is hitting `this.scene.children`, which it is.
// And `intersects[0].distance < 5` is checked.
// Let's change the traversal to explicitly look for `isInteractable`.

let interactionFix = `
                if (intersects.length > 0) {
                    let obj = intersects[0].object;
                    
                    // Traverse up to find the interactable root object
                    while(obj && !obj.userData.isInteractable && obj.parent && obj.parent.type !== 'Scene') {
                        obj = obj.parent;
                    }

                    if (obj && obj.userData.isInteractable && intersects[0].distance < 5) {
`;

content = content.replace(
    /if \(intersects\.length > 0\) \{[^]*?if \(obj\.userData\.isInteractable && intersects\[0\]\.distance < 5\) \{/,
    interactionFix
);

// Fix level snapping
let levelSnap = `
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
`;

content = content.replace(
    /mesh\.position\.copy\(position\);\s*mesh\.userData\.isLeveled = false;/g,
    levelSnap + "\n            mesh.userData.isLeveled = false;"
);

fs.writeFileSync('interactable.js', content);
