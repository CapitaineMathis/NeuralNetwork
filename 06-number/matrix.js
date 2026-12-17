export class Matrix {
    constructor(rows, cols) {
        this.rows = rows;
        this.cols = cols;
        this.data = [];

        for (let i = 0; i < this.rows; i++) {
            this.data[i] = [];
            for (let j = 0; j < this.cols; j++) {
                this.data[i][j] = 0;
            }
        }
    }

    static multiply(a, b) {
        if (a.cols !== b.rows) return undefined;
        let result = new Matrix(a.rows, b.cols);

        for (let i = 0; i < result.rows; i++) {
            for (let j = 0; j < result.cols; j++) {
                let sum = 0;
                for (let k = 0; k < a.cols; k++) {
                    sum += a.data[i][k] * b.data[k][j]
                }
                result.data[i][j] = sum;
            }
        }
        return result;
    }

    multiply(n) {
        if (n instanceof Matrix) {
            if (n.rows !== this.rows || n.cols !== this.cols) {
                throw new Error('Matrix dimensions must match.');
            }
            for (let i = 0; i < this.rows; i++) {
                for (let j = 0; j < this.cols; j++) {
                    this.data[i][j] *= n.data[i][j];
                }
            }
        } else if (typeof n === 'number') {
            for (let i = 0; i < this.rows; i++) {
                for (let j = 0; j < this.cols; j++) {
                    this.data[i][j] *= n;
                }
            }
        } else {
            throw new Error('Argument must be a Matrix or a number.');
        }
        return this;
    }


    add(n) {
        if (n instanceof Matrix) {
            if (n.rows !== this.rows || n.cols !== this.cols) {
                throw new Error('Matrix dimensions must match.');
            }
            for (let i = 0; i < this.rows; i++) {
                for (let j = 0; j < this.cols; j++) {
                    this.data[i][j] += n.data[i][j];
                }
            }
        } else if (typeof n === 'number') {
            for (let i = 0; i < this.rows; i++) {
                for (let j = 0; j < this.cols; j++) {
                    this.data[i][j] += n;
                }
            }
        } else {
            console.error(n)
            throw new Error('Argument must be a Matrix or a number.');
        }
    }


    static substract(a, b) {
        let result = new Matrix(a.rows, a.cols);
        for (let i = 0; i < result.rows; i++) {
            for (let j = 0; j < result.cols; j++) {
                result.data[i][j] = a.data[i][j] - b.data[i][j]
            }
        }
        return result;
    }

    randomize(min = 0, max = 1) {
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                this.data[i][j] = Math.random() * (max - min) + min;
            }
        }
    }

    static transpose(m) {
        let result = new Matrix(m.cols, m.rows);

        for (let i = 0; i < m.rows; i++) {
            for (let j = 0; j < m.cols; j++) {
                result.data[j][i] = m.data[i][j]
            }
        }
        return result;
    }

    transpose() {
        const newData = [];
        for (let j = 0; j < this.cols; j++) {
            newData[j] = [];
            for (let i = 0; i < this.rows; i++) {
                newData[j][i] = this.data[i][j];
            }
        }
        this.data = newData;
        [this.rows, this.cols] = [this.cols, this.rows];
    }

    map(fn) {
        // apply a function to every elements
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                this.data[i][j] = fn(this.data[i][j]);
            }
        }
    }
    
    static map(m, fn) {
        let result = new Matrix(m.rows, m.cols);
        for (let i = 0; i < m.rows; i++) {
            for (let j = 0; j < m.cols; j++) {
                result.data[i][j] = fn(m.data[i][j]);
            }
        }
        return result;
    }

    static fromArray(array = []) {
        let m = new Matrix(array.length, 1)
        for (let i = 0; i < array.length; i++) {
            m.data[i][0] = array[i];
        }
        return m;
    }

    toArray() {
        let array = [];
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                array.push(this.data[i][j]);
            }
        }
        return array;
    }


    substractScaled(m, scalar) {
        if (m.rows !== this.rows || m.cols !== this.cols) {
            throw new Error('Matrix dimensions must match.');
        }
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                this.data[i][j] -= scalar * m.data[i][j];
            }
        }
    }




    print() {
        console.table(this.data);
    }



    // random function for init the weight of the neural networks :
    #randomGaussian() {
        let u = 0, v = 0;
        while(u === 0) u = Math.random();
        while(v === 0) v = Math.random();
        return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    }
    // initialisation de He Kaiming (pour ReLu)
    init_weight_relu() {
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                this.data[i][j] = this.#randomGaussian() * Math.sqrt(2.0 / this.rows);
            }
        }
    }
    // initialisation de Xavier (pour sigmoid)
    init_weight_sigmoid() {
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                this.data[i][j] = this.#randomGaussian() * Math.sqrt(2.0 / (this.rows + this.cols));
            }
        }
    }
    // initialisation des bias
    init_bias() {
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                const bound = 1.0 / Math.sqrt(this.rows)
                this.data[i][j] = Math.random() * (2 * bound) - bound;
            }
        }
    }
}