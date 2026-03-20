const fs = require('fs');

let content = fs.readFileSync('c:/Users/piant/OneDrive - unibs.it/Desktop/Programmi/tuk-tuk/app.js', 'utf8');

// Replace Quiz logic
content = content.replace(
    /Avete fatto <strong>\$\{quizErrors\}<\/strong> errori \(massimo 1 consentito\)\. Riprova!/g,
    'Avete fatto <strong>${quizErrors}</strong> errori (massimo 1 consentito).'
);

const quizOldIf = `        if (!passed) {
             document.getElementById('quiz-content').innerHTML = \`
                <h2 class="cartoon-text text-error" style="font-size:2.5rem; margin-bottom:1rem;">\${title}</h2>
                <p style="font-size:1.2rem;">\${msg}</p>
                <button class="complete-btn" style="background:#2196F3; margin-top:20px;" onclick="resetQuiz()">Riprova Quiz</button>
             \`;
             return;
        }
        
        showMissionOutro(title, msg, true, passenger);`;

// Regex that ignores line endings
const regexQuizIf = /if \(!passed\) \{[\s\S]*?document\.getElementById\('quiz-content'\)\.innerHTML = `[\s\S]*?<h2 class="cartoon-text text-error".*?>\$\{title\}<\/h2>[\s\S]*?<p.*?>\$\{msg\}<\/p>[\s\S]*?<button.*?Riprova Quiz<\/button>[\s\S]*?`;[\s\S]*?return;[\s\S]*?\}[\s\S]*?showMissionOutro\(title, msg, true, passenger\);/g;

content = content.replace(regexQuizIf, `showMissionOutro(title, msg, passed, passenger);`);

// Replace Zaino logic
const regexZaino = /document\.getElementById\('zaino-status'\)\.innerHTML = `<h2 class="cartoon-text text-error">Tempo scaduto! 😱<\/h2>`;/g;
content = content.replace(regexZaino, `const passenger = state.passengers.find(p => p.id === state.selectedPassengerId);\n            showMissionOutro("Bocciati! 😱", "Tempo scaduto! Non siete riusciti a preparare gli zaini.", false, passenger);`);

fs.writeFileSync('c:/Users/piant/OneDrive - unibs.it/Desktop/Programmi/tuk-tuk/app.js', content, 'utf8');
console.log('Update complete.');
