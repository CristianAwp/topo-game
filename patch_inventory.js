import fs from 'fs';

let content = fs.readFileSync('inventory.js', 'utf8');

// Add to buttons dictionary
content = content.replace(
    "'theodolite': document.getElementById('item-theodolite'),",
    "'theodolite': document.getElementById('item-theodolite'),\n            'level': document.getElementById('item-level'),\n            'rod': document.getElementById('item-rod'),"
);

// Add shortcuts
content = content.replace(
    "case '5': this.selectItem('usb'); break;",
    "case '5': this.selectItem('level'); break;\n                case '6': this.selectItem('rod'); break;\n                case '7': this.selectItem('usb'); break;"
);

fs.writeFileSync('inventory.js', content);

// Also fix UI text in main
let html = fs.readFileSync('index.html', 'utf8');
html = html.replace('WASD to move, 1-5 to equip', 'WASD to move, 1-7 to equip');
fs.writeFileSync('index.html', html);
