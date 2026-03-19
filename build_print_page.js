const fs = require('fs');
const d = require('./cw_data_utf8.json');

let gridHTML = `<div style="display: grid; grid-template-columns: repeat(${d.grid[0].length}, 40px); grid-gap: 2px; border: 2px solid black; padding: 2px; width: fit-content; margin: 0 auto; background: black;">`;

let cellNumberMap = {}; // mapping from r_c to number
let questionCounter = 1;

// sort placed to assign standard numbers
d.placed.sort((a,b) => {
    if(a.r !== b.r) return a.r - b.r;
    return a.c - b.c;
});

d.placed.forEach(p => {
    const key = `${p.r}_${p.c}`;
    if (!cellNumberMap[key]) {
        cellNumberMap[key] = questionCounter++;
    }
    p.number = cellNumberMap[key];
});

for (let r = 0; r < d.grid.length; r++) {
    for (let c = 0; c < d.grid[r].length; c++) {
        const char = d.grid[r][c];
        if (char === ' ') {
            gridHTML += `<div style="background: black; width: 40px; height: 40px;"></div>`;
        } else {
            const num = cellNumberMap[`${r}_${c}`];
            const numHTML = num ? `<span style="position:absolute; top: 2px; left: 2px; font-size: 10px;">${num}</span>` : '';
            gridHTML += `<div style="background: white; width: 40px; height: 40px; position: relative;">
                ${numHTML}
            </div>`;
        }
    }
}
gridHTML += `</div>`;

const orizzontaliClues = d.placed.filter(p => p.d === 0).map(p => `<li><b>${p.number}.</b> ${p.clue}</li>`).join('');
const verticaliClues = d.placed.filter(p => p.d === 1).map(p => `<li><b>${p.number}.</b> ${p.clue}</li>`).join('');

const html = `<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <title>Cruciverba da Stampare</title>
    <style>
        body { font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; margin: 2rem; }
        .clues { display: flex; gap: 2rem; margin-top: 2rem; max-width: 800px; text-align: left; }
        .col { flex: 1; }
        ul { list-style: none; padding: 0; }
        li { margin-bottom: 0.8rem; }
        @media print {
            body { margin: 0; }
            button { display: none; }
        }
    </style>
</head>
<body>
    <h1>Cruciverba</h1>
    <button onclick="window.print()" style="margin-bottom: 2rem; padding: 10px 20px; font-size: 16px; cursor: pointer;">Stampa</button>
    ${gridHTML}
    <div class="clues">
        <div class="col">
            <h2>Orizzontali</h2>
            <ul>${orizzontaliClues}</ul>
        </div>
        <div class="col">
            <h2>Verticali</h2>
            <ul>${verticaliClues}</ul>
        </div>
    </div>
</body>
</html>`;

fs.writeFileSync('cruciverba_stampa.html', html, 'utf8');
console.log("Generato cruciverba_stampa.html");
