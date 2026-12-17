import { Matrix } from './matrix.js'

export class Layer {
    constructor(in_features, out_features, bias=true) {
        this.in_nodes = in_features;
        this.out_nodes = out_features;
        this.active_bias = bias;

        this.weight = new Matrix(this.out_nodes, this.in_nodes);
        this.bias = new Matrix(this.out_nodes, 1)

        this.inputs = null;
        this.dWeight = null;
        this.dBias = null;

        this.learning_rate = 0.1;
    }

    forward(input_array) {
        if (input_array.length != this.in_nodes) 
            throw new Error('input lenght dont match with in_features lenght.');
        
        this.inputs = Matrix.fromArray(input_array)

        let layer = Matrix.multiply(this.weight, this.inputs)
        if (this.active_bias) layer.add(this.bias)

        return layer.toArray();
    }

    backward(gradient_array) {
        const output_gradient = Matrix.fromArray(gradient_array);

        const inputs_T = Matrix.transpose(this.inputs);
        this.dWeight = Matrix.multiply(output_gradient, inputs_T);

        if (this.active_bias) this.dBias = output_gradient;

        const weight_T = Matrix.transpose(this.weight);
        const input_gradient = Matrix.multiply(weight_T, output_gradient);

        // W = W - (lr * dWeight)
        this.weight.substractScaled(this.dWeight, this.learning_rate);
        // B = B - (lr * dBias)
        if (this.active_bias) {
            this.bias.substractScaled(this.dBias, this.learning_rate);
        }
        
        

        return input_gradient.toArray();
    }

    setLearning_rate(n) { this.learning_rate = n; }
    getLearning_rate() { return this.learning_rate; }

    export_parameters() {
        return {
            weight: this.weight.data,
            bias: this.active_bias ? this.bias.data : null
        };
    }

    import_parameters(params) {
        this.weight.data = params.weight;
        if (this.active_bias && params.bias) {
            this.bias.data = params.bias;
        }
    }


    init_parameters(activation_type = 'relu') {
        this.activation_type = activation_type;
        if (activation_type === 'relu') {
            this.weight.init_weight_relu();
        } else if (activation_type === 'sigmoid') {
            this.weight.init_weight_sigmoid();
        } else {
            this.weight.randomize(-1, 1);
        }
        
        if (this.active_bias) this.bias.init_bias();
    }
}




export class ReLu {
    constructor() {
        this.inputs = [];
    }
    forward(input_array) {
        this.inputs = input_array;
        let result = []
        for (let i = 0; i < input_array.length; i++) {
            result.push(this.relu(input_array[i]));
        }
        return result;
    }

    backward(gradient_array) {
        let result = []
        for (let i = 0; i < gradient_array.length; i++) {
            result.push(gradient_array[i] * this.dRelu(this.inputs[i]));
        }
        return result;
    }

    relu(x) {
        return Math.max(0, x);
    }

    dRelu(x) {
        return x > 0 ? 1 : 0;
    }
}

export class Sigmoid {
    constructor() {
        this.outputs = [];
    }
    forward(input_array) {
        let result = []
        for (let i = 0; i < input_array.length; i++) {
            result.push(this.sigmoid(input_array[i]))
        }
        this.outputs = result;
        return result;
    }

    backward(gradient_array) { 
        let result = [];
        for (let i = 0; i < gradient_array.length; i++) {
            let s = this.outputs[i];
            let derivee = s * (1 - s);
            result.push(gradient_array[i] * derivee);
        }
        return result;
    }

    sigmoid(x) {
        return 1 / (1 + Math.exp(-x));
    }
    
    dSigmoid(x) {
        return this.sigmoid(x) * (1 - this.sigmoid(x))
    }
}







export class Optimizer {
    constructor(learning_rate = 0.1) {
        this.learning_rate = learning_rate;
    }

    // fonction de loss
    loss(input, target) {
        if (input.length !== target.length) 
            throw new Error('input length and target length do not match.');

        let sum_loss = 0;
        const n = input.length;

        for (let i = 0; i < n; i++) {
            sum_loss += Math.pow(input[i] - target[i], 2);
        }

        return sum_loss / n;
    }

    // loss_gradient(input, target) {
    //     if (input.length !== target.length) 
    //         throw new Error('input length and target length do not match.');

    //     const n = input.length;
    //     const gradient = new Array(n);

    //     for (let i = 0; i < n; i++) {
    //         gradient[i] = (2 / n) * (input[i] - target[i]);
    //     }

    //     return gradient;
    // }

    loss_gradient(input, target) {
        if (input.length !== target.length) 
            throw new Error('input length and target length do not match.');

        const n = input.length;
        const gradient = new Array(n);

        for (let i = 0; i < n; i++) {
            gradient[i] = input[i] - target[i];
        }

        return gradient;
    }
}

