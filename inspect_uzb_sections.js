const fs = require('fs');
const uzbHtml = fs.readFileSync('countries/uzbekistan.html', 'utf8');

// Let's inspect sections 4, 5, 6, 7 in uzbekistan.html
const sections = ['eligibility-section', 'intakes-timeline-section', 'cost-study-section', 'guidance-form-section'];

sections.forEach(s => {
    const start = uzbHtml.indexOf(`<section class="${s}`);
    if (start !== -1) {
        console.log(`\n=================== SECTION: ${s} ===================`);
        console.log(uzbHtml.substring(start, start + 600));
    }
});
