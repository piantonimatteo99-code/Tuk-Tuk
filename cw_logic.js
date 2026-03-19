const fs = require('fs');

function generateCrossword() {
    const words = [
        ["FARNESINA", "Mentre a Dubai il tempo passava, lei un aiuto invano cercava..."],
        ["ZAINO", "Se ti guardo da dietro si vede solo lui e non te"],
        ["CIOFECA", "Una cosa che non metteresti mai al collo"],
        ["BISCOTTO", "Mentre la glassa decora il Natale... sfoggi il tuo level..."],
        ["INGLESE", "Alle superiori ti faceva penare... proprio con lui ti laurei..."],
        ["COGENERA", "Dopo l'inglese che ti dava pena nera..."],
        ["RUM", "Il regalo per tua mamma... terminato"],
        ["GIORGIA", "Ammettere uno sbaglio... persona che non lo accetta"],
        ["ELNOS", "Quel posto off limits durante il weekend..."],
        ["ORECCHIE", "La tua mamma poteva farti alta... proprio delle belle..."]
    ];

    const gridSize = 50;
    const grid = Array.from({ length: gridSize }, () => Array(gridSize).fill(' '));
    const placedWords = [];

    function canPlace(word, r, c, d) {
        if (d === 0) {
            if (c + word.length > gridSize) return false;
            for (let i = 0; i < word.length; i++) {
                if (grid[r][c + i] !== ' ' && grid[r][c + i] !== word[i]) return false;
                if (grid[r][c + i] === ' ') {
                    if (r > 0 && grid[r - 1][c + i] !== ' ') return false;
                    if (r < gridSize - 1 && grid[r + 1][c + i] !== ' ') return false;
                }
            }
            if (c > 0 && grid[r][c - 1] !== ' ') return false;
            if (c + word.length < gridSize && grid[r][c + word.length] !== ' ') return false;
        } else {
            if (r + word.length > gridSize) return false;
            for (let i = 0; i < word.length; i++) {
                if (grid[r + i][c] !== ' ' && grid[r + i][c] !== word[i]) return false;
                if (grid[r + i][c] === ' ') {
                    if (c > 0 && grid[r + i][c - 1] !== ' ') return false;
                    if (c < gridSize - 1 && grid[r + i][c + 1] !== ' ') return false;
                }
            }
            if (r > 0 && grid[r - 1][c] !== ' ') return false;
            if (r + word.length < gridSize && grid[r + word.length][c] !== ' ') return false;
        }
        return true;
    }

    function placeWord(wordDetail, r, c, d) {
        const word = wordDetail[0];
        if (d === 0) {
            for (let i = 0; i < word.length; i++) grid[r][c + i] = word[i];
        } else {
            for (let i = 0; i < word.length; i++) grid[r + i][c] = word[i];
        }
        placedWords.push({ word: wordDetail[0], clue: wordDetail[1], r, c, d });
    }

    words.sort((a, b) => b[0].length - a[0].length);
    
    placeWord(words[0], Math.floor(gridSize / 2), Math.floor(gridSize / 2) - Math.floor(words[0][0].length / 2), 0);

    for (let i = 1; i < words.length; i++) {
        const wordDetail = words[i];
        const word = wordDetail[0];
        let placed = false;

        for (let r = 0; r < gridSize; r++) {
            for (let c = 0; c < gridSize; c++) {
                if (word.includes(grid[r][c])) {
                    const chr = grid[r][c];
                    let idxArr = [];
                    for(let k=0; k<word.length; k++) { if(word[k]===chr) idxArr.push(k); }

                    for (const idx of idxArr) {
                        if (canPlace(word, r, c - idx, 0)) {
                            placeWord(wordDetail, r, c - idx, 0);
                            placed = true;
                            break;
                        }
                        if (canPlace(word, r - idx, c, 1)) {
                            placeWord(wordDetail, r - idx, c, 1);
                            placed = true;
                            break;
                        }
                    }
                    if (placed) break;
                }
            }
            if (placed) break;
        }
        if (!placed) {
            for (let r = 0; r < gridSize; r++) {
                for (let c = 0; c < gridSize; c++) {
                    if (canPlace(word, r, c, 0)) {
                        placeWord(wordDetail, r, c, 0);
                        placed = true;
                        break;
                    }
                    if (canPlace(word, r, c, 1)) {
                        placeWord(wordDetail, r, c, 1);
                        placed = true;
                        break;
                    }
                }
                if (placed) break;
            }
        }
    }

    let minR = gridSize, maxR = 0, minC = gridSize, maxC = 0;
    for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
            if (grid[r][c] !== ' ') {
                minR = Math.min(minR, r);
                maxR = Math.max(maxR, r);
                minC = Math.min(minC, c);
                maxC = Math.max(maxC, c);
            }
        }
    }

    const croppedGrid = [];
    for (let r = minR; r <= maxR; r++) {
        const row = [];
        for (let c = minC; c <= maxC; c++) {
            row.push(grid[r][c]);
        }
        croppedGrid.push(row);
    }

    // assign questions numbers layout
    placedWords.forEach(dw => {
        dw.r -= minR;
        dw.c -= minC;
    });

    fs.writeFileSync('cw_data_utf8.json', JSON.stringify({ grid: croppedGrid, placed: placedWords }, null, 2), 'utf8');
}

generateCrossword();
