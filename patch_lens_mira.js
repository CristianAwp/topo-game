import fs from 'fs';

let content = fs.readFileSync('lens_system.js', 'utf8');

content = content.replace(
    "if (obj.userData.type === 'prism') {",
    "if (obj.userData.type === 'prism' || obj.userData.type === 'rod') {"
);

fs.writeFileSync('lens_system.js', content);
