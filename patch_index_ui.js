import fs from 'fs';
let html = fs.readFileSync('index.html', 'utf8');
html = html.replace(
    'E to interact',
    'E to interact, R to delete'
);
fs.writeFileSync('index.html', html);
