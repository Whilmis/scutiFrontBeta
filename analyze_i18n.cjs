const fs = require('fs');
const path = require('path');

const dirs = ['pages', 'components'];
const allFiles = [];

const walkSync = function (dir, filelist) {
    const files = fs.readdirSync(dir);
    filelist = filelist || [];
    files.forEach(function (file) {
        if (fs.statSync(path.join(dir, file)).isDirectory()) {
            filelist = walkSync(path.join(dir, file), filelist);
        }
        else {
            if (file.endsWith('.tsx')) {
                filelist.push(path.join(dir, file));
            }
        }
    });
    return filelist;
};

dirs.forEach(d => walkSync(path.join(__dirname, d), allFiles));

const results = [];

allFiles.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');

    // Look for attributes like placeholder="Something", title="Something", alt="Something"
    const attrRegex = /(?:placeholder|title|alt)=["']([^"']{2,})["']/g;
    let match;
    const hardcodedAttrs = [];
    while ((match = attrRegex.exec(content)) !== null) {
        if (!match[1].startsWith('{') && !match[1].startsWith('http')) {
            hardcodedAttrs.push(match[1]);
        }
    }

    // Look for JSX text content >Some text<
    // This is a naive regex but catches most hardcoded text
    const textRegex = />\s*([^<>{}\n]+?)\s*</g;
    const hardcodedTexts = [];
    while ((match = textRegex.exec(content)) !== null) {
        const textStr = match[1].trim();
        // Ignore single characters, pure numbers, or common symbolic things
        if (textStr.length > 1 && /[a-zA-Z]/.test(textStr) && !textStr.includes('/*') && textStr !== '&times;' && textStr !== '©') {
            hardcodedTexts.push(textStr);
        }
    }

    if (hardcodedAttrs.length > 0 || hardcodedTexts.length > 0) {
        const hasUseTranslation = content.includes('useTranslation');
        results.push({
            file: file,
            hasUseTranslation,
            hardcodedAttrs: hardcodedAttrs.slice(0, 5), // show sample
            hardcodedTexts: hardcodedTexts.slice(0, 5) // show sample
        });
    }
});
fs.writeFileSync('i18n_results_utf8.json', JSON.stringify(results, null, 2), 'utf8');
