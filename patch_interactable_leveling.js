import fs from 'fs';

let content = fs.readFileSync('interactable.js', 'utf8');

// Allow 'level' to enter leveling minigame and lens
content = content.replace(
    "if ((type === 'station' || type === 'theodolite')) {",
    "if ((type === 'station' || type === 'theodolite' || type === 'level')) {"
);

fs.writeFileSync('interactable.js', content);
