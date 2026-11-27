const fs = require('fs');

const destHtml = fs.readFileSync('destinations.html', 'utf8');

// Find Bangladesh or UAE in destinations.html
const bngIdx = destHtml.indexOf('Bangladesh');
if (bngIdx !== -1) {
    console.log('--- Found Bangladesh in destinations.html ---');
    console.log(destHtml.substring(bngIdx - 300, bngIdx + 400));
}

const uaeIdx = destHtml.indexOf('UAE');
if (uaeIdx !== -1) {
    console.log('\n--- Found UAE in destinations.html ---');
    console.log(destHtml.substring(uaeIdx - 300, uaeIdx + 400));
}
