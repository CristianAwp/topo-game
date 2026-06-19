import fs from 'fs';

let content = fs.readFileSync('interactable.js', 'utf8');

// There are two places where stationName is set now: one for level, one for station/theodolite.
// Since we used /g, it replaced both. But let's check if the replaced code actually exists.
// Wait, in my previous code I used:
// `mesh.userData.stationName = nearestNail.userData.pointName;`
// `mesh.userData.stationName = "Free Station";`
// I did NOT use the ternary operator in interactable.js. So the regex failed.

content = content.replace(
    /mesh\.userData\.stationName = nearestNail\.userData\.pointName;\s*\} else \{\s*mesh\.position\.copy\(position\);\s*mesh\.userData\.stationName = "Free Station";\s*\}/g,
    `mesh.userData.stationName = nearestNail.userData.pointName;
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
            mesh.userData.h_aparat = hInput;`
);

fs.writeFileSync('interactable.js', content);
