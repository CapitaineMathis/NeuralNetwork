export class Perceptron {
    constructor(n = 2) {
        this.weights = new Array(n);
        this.learning_rate = 0.01;

        for (let i = 0; i < this.weights.length; i++) {
            // this.weights[i] = Math.random() * 2 - 1;
            this.weights[i] = 0;
        }
    }


    guess(inputs=[]) {
        let sum = 0;

        for (let i = 0; i < this.weights.length; i++) {
            sum += inputs[i] * this.weights[i];
            
        }
        return this.sign(sum)

        // y = ( w1/w2 ) * x + bias
    }

    // the activation function
    sign(n) {
        return n >= 0 ? 1 : -1
    }

    train(inputs, target) {
        let guess = this.guess(inputs);
        let error = target - guess;

        if (error == 0) return;

        // tune all the weights
        for (let i = 0; i < this.weights.length; i++) {
            // w[i] += learning_rate * (target - guess) * inputs[i]
            this.weights[i] += error * inputs[i] * this.learning_rate;
        }

        this.learning_rate *= 0.999;
        if (this.learning_rate < 0.0001) this.learning_rate = 0.0001;
    }
}
