import fs from 'fs';

let content = fs.readFileSync('lens_system.js', 'utf8');

// Also we need to get point name of target (prism/rod). And set h_prisma
let measurementLogic = `
        // Identify target name and height
        const targetName = prismHit.userData.pointName || ("P" + (this.activeInstrument.userData.measurements.length + 1));
        const h_prisma = prismHit.userData.type === 'rod' ? "0.000" : "2.000";

        this.activeInstrument.userData.measurements.push({
            pointId: targetName,
            distance: dStr,
            hz: aStr,
            v: zStr,
            h_prisma: h_prisma
        });
`;

content = content.replace(
    /this\.activeInstrument\.userData\.measurements\.push\(\{[\s\S]*?\}\);/s,
    measurementLogic
);

fs.writeFileSync('lens_system.js', content);
