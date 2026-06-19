import fs from 'fs';

let content = fs.readFileSync('interactable.js', 'utf8');

// The issue might be distance. Raycast hits the bounding box or something further away?
// Actually `intersects` returns an array sorted by distance.
// The first element `intersects[0]` is the closest object.
// If the closest object is the terrain (distance = 2m, e.g. looking down at the feet of the tripod),
// then the while loop traverses up to `Scene`, doesn't find `isInteractable`, and fails!
// Instead, we should check ALL objects in the raycast path, up to 5 meters, to see if they belong to an interactable object!

let traverseFix = `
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
`;

content = content.replace(
    /if \(intersects\.length > 0\) \{[^]*?if \(obj && obj\.userData\.isInteractable && intersects\[0\]\.distance < 5\) \{/,
    traverseFix
);

fs.writeFileSync('interactable.js', content);
