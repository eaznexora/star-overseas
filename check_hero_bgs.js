const fs = require('fs');

const countries = ['uae', 'uzbekistan', 'bangladesh', 'egypt', 'georgia', 'kazakhstan', 'nepal', 'russia'];

countries.forEach(c => {
    const html = fs.readFileSync(`countries/${c}.html`, 'utf8');
    const heroBgMatch = html.match(/<div class=["']uae-hero-bg["']>([\s\S]*?)<\/div>/i);
    if (heroBgMatch) {
        console.log(`${c}.html hero bg:`, heroBgMatch[1].trim());
    } else {
        console.log(`${c}.html hero bg NOT FOUND`);
    }
});
