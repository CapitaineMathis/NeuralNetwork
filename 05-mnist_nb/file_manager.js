/*
* Gen with Gemini AI
*/
export class csv {
    constructor(path) {
        this.path = path;
        this.csvText = "";
        this.lines = [];

        this.ready = this.get_file(path);
    }

    async get_file(path) {
        try {
            const response = await fetch(path);
            
            if (!response.ok) {
                throw new Error(`Erreur HTTP : ${response.status}`);
            }

            this.csvText = await response.text();
            this.parseLines();

        } catch (error) {
            console.error("get_file() :", error);
        }
    }

    parseLines() {
        // 1. On retire le caractère invisible BOM (\uFEFF) s'il existe
        let text = this.csvText.replace(/^\uFEFF/, '').trim();
        
        // 2. Découpage intelligent par ligne
        const rawLines = text.split(/\r?\n(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)/);
        
        // 3. Suppression des lignes vides
        this.lines = rawLines.filter(line => line.trim().length > 0);
        
        // 4. Si la première ligne contient "image" (peu importe le reste), c'est l'en-tête : on le supprime
        if (this.lines.length > 0 && this.lines[0].toLowerCase().includes('image')) {
            this.lines.shift();
        }
    }

    getTotalLines() {
        return this.lines.length;
    }

    async getMatrixAndLabel(lineIndex) {
        await this.ready;

        if (lineIndex < 0 || lineIndex >= this.lines.length) {
            throw new Error(`Index hors limites. Total de lignes : ${this.lines.length}`);
        }

        const line = this.lines[lineIndex];

        // Trouve la séparation du CSV
        const lastCommaIndex = line.lastIndexOf(',');
        if (lastCommaIndex === -1) {
            throw new Error(`Ligne mal formatée à l'index ${lineIndex} : aucune virgule trouvée.`);
        }

        let imagePart = line.substring(0, lastCommaIndex).trim();
        const labelPart = line.substring(lastCommaIndex + 1).trim();

        const label = parseInt(labelPart, 10);

        // Nettoyage de la structure CSV (enlève les " au début et à la fin et transforme les "" en ")
        if (imagePart.startsWith('"') && imagePart.endsWith('"')) {
            imagePart = imagePart.substring(1, imagePart.length - 1).replace(/""/g, '"');
        }

        // Nouvelle Regex robuste : cherche b'...' ou b"..." et gère les échappements \ à l'intérieur
        const matchSingle = imagePart.match(/b'((?:\\.|[^'\\])*)'/);
        const matchDouble = imagePart.match(/b"((?:\\.|[^"\\])*)"/);
        const bytesMatch = matchSingle || matchDouble;

        if (!bytesMatch) {
            console.error("Aperçu de la ligne en erreur :", imagePart.substring(0, 100));
            throw new Error("Impossible d'extraire les octets de la ligne.");
        }

        const rawByteString = bytesMatch[1];
        
        const pngUint8Array = this.parsePythonBytes(rawByteString);
        const matrix = await this.pngToMatrix2D(pngUint8Array, 28, 28);

        return {
            matrix: matrix,
            label: label
        };
    }

    parsePythonBytes(str) {
        const bytes = [];
        let i = 0;
        
        while (i < str.length) {
            if (str[i] === '\\') {
                if (str[i + 1] === 'x') {
                    const hex = str.substring(i + 2, i + 4);
                    bytes.push(parseInt(hex, 16));
                    i += 4;
                } else if (str[i + 1] === 'n') {
                    bytes.push(10); // \n
                    i += 2;
                } else if (str[i + 1] === 'r') {
                    bytes.push(13); // \r
                    i += 2;
                } else if (str[i + 1] === 't') {
                    bytes.push(9); // \t
                    i += 2;
                } else if (str[i + 1] === '\\') {
                    bytes.push(92); // \\
                    i += 2;
                } else if (str[i + 1] === "'") {
                    bytes.push(39); // \'
                    i += 2;
                } else if (str[i + 1] === '"') {
                    bytes.push(34); // \"
                    i += 2;
                } else {
                    bytes.push(str.charCodeAt(i + 1));
                    i += 2;
                }
            } else {
                bytes.push(str.charCodeAt(i));
                i++;
            }
        }
        
        return new Uint8Array(bytes);
    }

    pngToMatrix2D(uint8Array, width = 28, height = 28) {
        return new Promise((resolve, reject) => {
            const blob = new Blob([uint8Array], { type: 'image/png' });
            const url = URL.createObjectURL(blob);
            const img = new Image();

            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);

                const imgData = ctx.getImageData(0, 0, width, height).data;
                const matrix = [];

                for (let y = 0; y < height; y++) {
                    const row = [];
                    for (let x = 0; x < width; x++) {
                        const index = (y * width + x) * 4;
                        const r = imgData[index];
                        const g = imgData[index + 1];
                        const b = imgData[index + 2];
                        
                        const grayscale = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
                        row.push(grayscale);
                    }
                    matrix.push(row);
                }

                URL.revokeObjectURL(url);
                resolve(matrix);
            };

            img.onerror = (err) => {
                URL.revokeObjectURL(url);
                reject(new Error("Erreur lors de la lecture de l'image PNG : " + err));
            };

            img.src = url;
        });
    }
}