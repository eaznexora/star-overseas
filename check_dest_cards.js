const fs = require('fs');

const destHtml = fs.readFileSync('destinations.html', 'utf8');

const cardRegex = /<div class=["']destination-card["'][^>]*>([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>/gi;
let m;
let i = 1;
console.log('Cards in destinations.html:');
const matches = destHtml.match(/<a[^>]+class=["']destination-card["'][^>]*>([\s\S]*?)<\/a>|<div[^>]+class=["']destination-card["'][^>]*>([\s\S]*?)<\/div>/gi) || [];
console.log('Found destination-cards:', matches.length);

const imgRegex = /class=["']destination-thumb["'][^>]*>([\s\S]*?)<\/div>/gi;
while ((m = imgRegex.exec(destHtml)) !== null) {
    console.log(`${i++}. ${m[1].trim()}`);
}
