const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'dist/rcx-program-admin-react/browser/index.html');

fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
        console.error(err);
        return;
    }
    const result = data.replace(/media="print" onload="this.media='all'"/g, 'media="all"');

    fs.writeFile(filePath, result, 'utf8', (err) => {
        if (err) console.error(err);
    });
});