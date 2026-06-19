import fs from 'fs';

let html = fs.readFileSync('index.html', 'utf8');

// Add Mira and Nivela buttons to inventory
html = html.replace(
    '<button id="item-theodolite">Theodolite</button>',
    '<button id="item-theodolite">Theodolite</button>\n        <button id="item-level">Nivela</button>\n        <button id="item-rod">Mira</button>'
);

fs.writeFileSync('index.html', html);
