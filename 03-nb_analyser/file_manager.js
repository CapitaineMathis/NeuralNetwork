/*
* Gen with Gemini AI
*/
let warningCount = 0;
import fs from 'fs';
import readline from 'readline';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class csv {
    constructor(pathInput) {
        this.filePath = path.resolve(__dirname, pathInput);
    }

    async getLine(lineIndex) {
        const fileStream = fs.createReadStream(this.filePath, { encoding: 'utf8' });
        const rl = readline.createInterface({
            input: fileStream,
            crlfDelay: Infinity
        });

        let currentIndex = -1;

        for await (let line of rl) {
            // Ignorer l'en-tête s'il existe
            if (currentIndex === -1 && line.toLowerCase().includes('image')) {
                continue;
            }

            currentIndex++;

            if (currentIndex === lineIndex) {
                rl.close();
                fileStream.destroy();
                return line;
            }
        }

        throw new Error(`Index ${lineIndex} hors limites (Total trouvé: ${currentIndex + 1})`);
    }

    /**
     * Compte le nombre de lignes rapidement sans parser leur contenu.
     */
    async getTotalLines() {
        const fileStream = fs.createReadStream(this.filePath);
        const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

        let count = 0;
        for await (const line of rl) {
            if (count === 0 && line.toLowerCase().includes('image')) continue;
            if (line.trim()) count++;
        }
        return count;
    }

    async getMatrixAndLabel(lineIndex) {
        const line = await this.getLine(lineIndex);

        const lastCommaIndex = line.lastIndexOf(',');
        if (lastCommaIndex === -1) {
            throw new Error(`Ligne mal formatée : aucune virgule trouvée.`);
        }

        let imagePart = line.substring(0, lastCommaIndex).trim();
        const labelPart = line.substring(lastCommaIndex + 1).trim();
        const label = parseInt(labelPart, 10);

        // Nettoyage des guillemets du CSV
        if (imagePart.startsWith('"') && imagePart.endsWith('"')) {
            imagePart = imagePart.substring(1, imagePart.length - 1).replace(/""/g, '"');
        }

        // On cherche le TOUT PREMIER b' ou b" au début de la chaîne
        const match = imagePart.match(/b(['"])/);
        if (!match) {
            throw new Error("Marqueur b' ou b\" introuvable.");
        }

        const startIdx = match.index + 2; // On avance de 2 caractères (b + le guillemet)
        const quoteChar = match[1];       // On garde en mémoire si c'est ' ou "

        let endIdx = startIdx;
        while (endIdx < imagePart.length) {
            if (imagePart[endIdx] === '\\') {
                endIdx += 2; // On saute l'antislash ET le caractère échappé
            } else if (imagePart[endIdx] === quoteChar) {
                break; // On a trouvé le vrai guillemet de fermeture
            } else {
                endIdx++;
            }
        }

        const rawByteString = imagePart.substring(startIdx, endIdx);
        const buffer = this.parsePythonBytes(rawByteString);

        let matrix;

        // Cas 1 : L'image est déjà un tableau brut de 784 octets
        if (buffer.length === 784) {
            matrix = [];
            for (let y = 0; y < 28; y++) {
                const row = new Array(28);
                const offset = y * 28;
                for (let x = 0; x < 28; x++) {
                    row[x] = buffer[offset + x];
                }
                matrix.push(row);
            }
        } else {
            // Cas 2 : C'est une image compressée (ex: PNG), on utilise sharp
            matrix = await this.pngToMatrix2D(buffer, 28, 28);
        }

        return { matrix, label };
    }

    parsePythonBytes(str) {
        const bytes = [];
        let i = 0;
        const len = str.length;

        while (i < len) {
            if (str[i] === '\\') {
                i++;
                if (i >= len) break;

                const nextChar = str[i];

                if (nextChar === 'x') {
                    // Échappement Hexadécimal (\x89)
                    const hex = str.substring(i + 1, i + 3);
                    const val = parseInt(hex, 16);
                    bytes.push(isNaN(val) ? 0 : val);
                    i += 3;
                } else if (nextChar >= '0' && nextChar <= '7') {
                    // Échappement Octal Python (\000, \0, \12, etc.)
                    let octalStr = '';
                    while (i < len && str[i] >= '0' && str[i] <= '7' && octalStr.length < 3) {
                        octalStr += str[i];
                        i++;
                    }
                    const val = parseInt(octalStr, 8);
                    bytes.push(isNaN(val) ? 0 : val);
                } else if (nextChar === 'n') { bytes.push(10); i++;
                } else if (nextChar === 'r') { bytes.push(13); i++;
                } else if (nextChar === 't') { bytes.push(9); i++;
                } else if (nextChar === '\\') { bytes.push(92); i++;
                } else if (nextChar === "'") { bytes.push(39); i++;
                } else if (nextChar === '"') { bytes.push(34); i++;
                } else if (nextChar === 'a') { bytes.push(7); i++; // alert
                } else if (nextChar === 'b') { bytes.push(8); i++; // backspace
                } else if (nextChar === 'f') { bytes.push(12); i++; // formfeed
                } else if (nextChar === 'v') { bytes.push(11); i++; // vertical tab
                } else if (nextChar === '0') { bytes.push(0); i++; 
                } else {
                    bytes.push(str.charCodeAt(i) & 0xFF); i++;
                }
            } else {
                bytes.push(str.charCodeAt(i) & 0xFF);
                i++;
            }
        }

        // On s'assure de renvoyer un Buffer Node.js parfait
        return Buffer.from(new Uint8Array(bytes));
    }

    async pngToMatrix2D(buffer, width = 28, height = 28) {
        try {
            const { data } = await sharp(buffer)
                .resize(width, height)
                .grayscale()
                .raw()
                .toBuffer({ resolveWithObject: true });

            const matrix = [];
            for (let y = 0; y < height; y++) {
                const row = new Array(width);
                const offset = y * width;
                for (let x = 0; x < width; x++) {
                    row[x] = data[offset + x];
                }
                matrix.push(row);
            }
            return matrix;
        } catch (err) {
            console.warn("Avertissement : Image PNG illisible décodée comme vide.");
            return Array.from({ length: height }, () => new Array(width).fill(0));
        }
    }
}