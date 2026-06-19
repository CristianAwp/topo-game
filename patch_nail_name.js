import fs from 'fs';

let content = fs.readFileSync('interactable.js', 'utf8');

let nailNaming = `
        if (itemType === 'nail') {
            document.exitPointerLock();
            this.nailCount++;
            let pointName = prompt("Introdu numele punctului (ex: S1, S2, 100):", "S" + this.nailCount);
            if (!pointName || pointName.trim() === "") {
                pointName = "S" + this.nailCount;
            }
`;

content = content.replace(
    /if \(itemType === 'nail'\) \{\s*this\.nailCount\+\+;\s*const pointName = "S" \+ this\.nailCount;/,
    nailNaming
);

fs.writeFileSync('interactable.js', content);
