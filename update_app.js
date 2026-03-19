const fs = require('fs');

const d = require('./cw_data_utf8.json');
let appJs = fs.readFileSync('app.js', 'utf8');

// replace the cwSolution
const newCwSolutionStr = 'const cwSolution = ' + JSON.stringify(d.grid, null, 4) + ';';

// The old block is:
// const crosswordGrid = [ ... ];
// const cwSolution = [ ... ];
// let's replace by string replacement.
appJs = appJs.replace(/const crosswordGrid = \[[\s\S]*?];/, '');

appJs = appJs.replace(/const cwSolution = \[[\s\S]*?];/, newCwSolutionStr);

appJs = appJs.replace(
    /cwContainer\.innerHTML = '';/,
    "cwContainer.innerHTML = '';\n    cwContainer.style.gridTemplateColumns = `repeat(${cwSolution[0].length}, 25px)`;"
);

appJs = appJs.replace(/for \(let r = 0; r < 5; r\+\+\) \{/g, 'for (let r = 0; r < cwSolution.length; r++) {');
appJs = appJs.replace(/for \(let c = 0; c < 6; c\+\+\) \{/g, 'for (let c = 0; c < cwSolution[r].length; c++) {');

appJs = appJs.replace(
    /\`<div class="cw-cell empty"><\/div>\`/g,
    '\`<div class="cw-cell empty" style="width:25px;height:25px;min-width:25px;min-height:25px;"></div>\`'
);

appJs = appJs.replace(
    /\`<input type="text" class="cw-cell input-cell" data-r="\${r}" data-c="\${c}" maxlength="1" onkeyup="this.value=this.value.toUpperCase\(\); checkCrossword\(\)">\`/g,
    '\`<input type="text" class="cw-cell input-cell" style="width:25px;height:25px;min-width:25px;min-height:25px;font-size:1rem;padding:0;" data-r="${r}" data-c="${c}" maxlength="1" onkeyup="this.value=this.value.toUpperCase(); checkCrossword()">\`'
);

// We also need to add clues. We have to update missionHTML strings for cruciverba.
const orizzontaliHTML = d.placed.filter(p => p.d === 0).map((p, idx) => `<li><b>${p.word}</b>: ${p.clue}</li>`).join('');
const verticaliHTML = d.placed.filter(p => p.d === 1).map((p, idx) => `<li><b>${p.word}</b>: ${p.clue}</li>`).join('');

const newCluesHTML = `
                        <h3>Orizzontali</h3>
                        <ul style="font-size: 0.9rem; text-align: left;">
                            ${orizzontaliHTML}
                        </ul>
                        <h3>Verticali</h3>
                        <ul style="font-size: 0.9rem; text-align: left;">
                            ${verticaliHTML}
                        </ul>
`;

// There are two places with cw-clues
appJs = appJs.replace(/<div class="cw-clues">[\s\S]*?<\/div>\s*<div id="cw-success-msg">/g, `<div class="cw-clues">${newCluesHTML}</div>\n                    <div id="cw-success-msg">`);

// Update mission details text to represent we have real questions
fs.writeFileSync('app.js', appJs, 'utf8');
console.log("Updated app.js!");
