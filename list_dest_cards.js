const fs = require('fs');

const destHtml = fs.readFileSync('destinations.html', 'utf8');

const regex = /<a[^>]+href=["']([^"']+)["'][^>]*class=["']dest-card["'][^>]*>([\s\S]*?)<\/a>/gi;
let m;
let i = 1;
while ((m = regex.exec(destHtml)) !== null) {
    const link = m[1];
    const chunk = m[2];
    const h3Match = chunk.match(/<h3>([\s\S]*?)<\/h3>/i);
    const imgMatch = chunk.match(/<img[^>]+src=["']([^"']+)["']/i);
    const h3 = h3Match ? h3Match[1].replace(/<[^>]+>/g, '').trim() : 'Unknown';
    const src = imgMatch ? imgMatch[1] : 'No img';
    console.log(`${i++}. ${h3} (${link}) -> ${src}`);
}
