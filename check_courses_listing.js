const fs = require('fs');

const coursesHtml = fs.readFileSync('courses.html', 'utf8');
const listStart = coursesHtml.indexOf('class="courses-listing-section"');
console.log(coursesHtml.substring(listStart, listStart + 2500));
