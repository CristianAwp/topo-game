import fs from 'fs';

let content = fs.readFileSync('interactable.js', 'utf8');

// 1. Ask for instrument height when placing station/theodolite/level
let hAparatLogic = `
            mesh.userData.stationName = nearestNail ? nearestNail.userData.pointName : "Free Station";
            
            // Unlock mouse briefly to show prompt
            document.exitPointerLock();
            let hInput = prompt("Introdu inaltimea aparatului (h_aparat) in metri:", "1.600");
            if (!hInput || isNaN(parseFloat(hInput))) {
                hInput = "1.600";
            } else {
                hInput = parseFloat(hInput).toFixed(3);
            }
            mesh.userData.h_aparat = hInput;
`;

content = content.replace(
    /mesh\.userData\.stationName = nearestNail \? nearestNail\.userData\.pointName : "Free Station";/g,
    hAparatLogic
);

// 2. Update Export logic to use the specific instrument's height
content = content.replace(
    /const h_aparat = "1\.600";/,
    `const h_aparat = obj.userData.h_aparat || "1.600";`
);

fs.writeFileSync('interactable.js', content);
