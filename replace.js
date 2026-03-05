
const fs = require("fs");
const path = require("path");

function replaceInFile(filePath) {
    let content = fs.readFileSync(filePath, "utf8");
    let initialContent = content;

    content = content.replace(/"جميع المدن", "نواكشوط", "نواذيبو", "روصو", "كيهيدي", "أطار", "زويرات"/g, 
        `"جميع المدن", "نواكشوط", "نواذيبو", "كيفة", "كيهيدي", "روصو", "النعمة", "أطار", "سيلبابي", "الزويرات", "ألاك", "تجكجة", "العيون", "بوكي", "بوتيلميت", "أكجوجت"`);

    content = content.replace(/"Toutes les villes", "Alger", "Oran", "Constantine", "Annaba", "Sétif"/g,
        `"Toutes les villes", "Nouakchott", "Nouadhibou", "Kiffa", "Kaédi", "Rosso", "Néma", "Atar", "Sélibaby", "Zouérat", "Aleg", "Tidjikja", "Aioun", "Boghé", "Boutilimit", "Akjoujt"`);
        
    content = content.replace(/Alger/g, "Nouakchott");
    content = content.replace(/الجزائر العاصمة/g, "نواكشوط");

    content = content.replace(/"د\.ج"/g, `"أوقية"`);
    content = content.replace(/'د\.ج'/g, `'أوقية'`);
    content = content.replace(/\u0027د\.ج\u0027/g, `\u0027أوقية\u0027`);
    
    content = content.replace(/"DA"/g, `"MRU"`);
    content = content.replace(/'DA'/g, `'MRU'`);
    content = content.replace(/\u0027DA\u0027/g, `\u0027MRU\u0027`);

    content = content.replace(/د\.ج/g, `أوقية`);

    if (content !== initialContent) {
        fs.writeFileSync(filePath, content, "utf8");
        console.log("Updated", filePath);
    }
}

function processDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processDir(fullPath);
        } else if (fullPath.endsWith(".js") || fullPath.endsWith(".json") || fullPath.endsWith(".css")) {
            replaceInFile(fullPath);
        }
    }
}

processDir(path.join(__dirname, "src"));

