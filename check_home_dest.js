const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');

const destStart = indexHtml.indexOf('class="destinations-section"');
if (destStart !== -1) {
    const destEnd = indexHtml.indexOf('</section>', destStart) + 10;
    console.log(indexHtml.substring(destStart - 20, destEnd));
}
