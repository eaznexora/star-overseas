const fs = require('fs');
const path = require('path');

function searchAll(dir) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) {
            if (e.name !== 'node_modules' && e.name !== '.git') searchAll(full);
        } else if (/\.(png|jpg|jpeg|webp)$/i.test(e.name)) {
            if (/uzbek|russia/i.test(e.name)) console.log(full);
        }
    });
}
searchAll('.');
