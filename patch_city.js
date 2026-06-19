import fs from 'fs';

let content = fs.readFileSync('environment.js', 'utf8');

// Increase city size and flatten area
content = content.replace(
    'if (distFromCenter < 50) {',
    'if (distFromCenter < 120) {'
);
content = content.replace(
    'y *= (distFromCenter / 50);',
    'y *= (distFromCenter / 120);'
);

content = content.replace(
    'const citySize = 40;',
    'const citySize = 100;'
);
content = content.replace(
    'for (let i = 0; i < 30; i++) {',
    'for (let i = 0; i < 20; i++) {'
);

fs.writeFileSync('environment.js', content);
