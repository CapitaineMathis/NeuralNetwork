import { csv } from "./file_manager.js";
import { Layer, ReLu, Sigmoid, Optimizer } from "./nn.js";
import fs from 'fs';

let layer1;
let layer2;
let layer3;
let layer4;
let relu;
let sigmoide;
let optimizer;

let train;
let test;

let lr = 0.01

async function init() {
    const temp_start = performance.now();
    //* ----- Neural Network -----
    // 784 -> 128 -> 64 -> 32 -> 10 => 110.912 params
    layer1 = new Layer(784, 128);
    layer2 = new Layer(128, 64);
    layer3 = new Layer(64, 32);
    layer4 = new Layer(32, 10);

    relu = new ReLu();
    sigmoide = new Sigmoid();

    // learning_rate

    layer1.setLearning_rate(lr);
    layer2.setLearning_rate(lr);
    layer3.setLearning_rate(lr);
    layer4.setLearning_rate(lr);
    optimizer = new Optimizer(lr);


    // init weight
    layer1.init_parameters('relu');
    layer2.init_parameters('relu');
    layer3.init_parameters('relu');
    layer4.init_parameters('sigmoid');

    //* ----- Data -----
    train = new csv('../mnist/train.csv');
    test = new csv('../mnist/test.csv');

    //* ---- Training ----

    const epochs = 10; 
    const train_size = await train.getTotalLines();

    for (let e = 0; e < epochs; e++) {
        for (let i = 0; i < train_size; i++) {
            let total_loss = 0;
            const { matrix, label } = await train.getMatrixAndLabel(i);

            const data = matrix.flat().map(x => x / 255);

            let target = new Array(10).fill(0);
            target[label] = 1;

            const output = nn_forward(data);
            total_loss += optimizer.loss(output, target);
            nn_backward(output, target);

            if ((i + 1) % 1000 === 0) {
                console.log(`Train -> e=${e+1}/10 - i=${i+1} - loss : ${(total_loss / 4).toFixed(16)}`);
            }
        }
    }


    

    //* ----- Test -----
    let sum = 0
    for (let i = 0; i < await test.getTotalLines(); i++) {
        const { matrix, label } = await test.getMatrixAndLabel(i);
        const nn_response = nn_forward(matrix.flat());

        const hint = nn_response.indexOf(Math.max(...nn_response));

        if (hint == label) {
            sum += 1;
        }
    }
    const success = ( sum / await test.getTotalLines() ) * 100

    //* ----- Save params -----

    const modelData = {
        layer1: layer1.export_parameters(),
        layer2: layer2.export_parameters(),
        layer3: layer3.export_parameters(),
        layer4: layer4.export_parameters()
    };
    const jsonString = JSON.stringify(modelData, null, 2);
    fs.writeFileSync('weight_2.json', jsonString);


    //* ----- Result -----
    const temp_end = performance.now();
    console.log(`time :${(temp_end - temp_start) / 1000}s`)
    console.log(`success: ${success}%`)
    
    
    //* ----- test 2 -----
    // time :8067s => 2 h 14 min 27 s
    // success: 88.92%
}

/*
function nn_forward(x = []) {
    x = in_layer1.forward(x);
    x = relu.forward(x);
    x = h_layer2.forward(x);
    x = relu.forward(x);
    x = out_layer3.forward(x);
    x = sigmoide.forward(x);
    return x;
}

async function nn_backward(input, target) {
    let grad = optimizer.loss_gradient(input, target);
        
    grad = sigmoide.backward(grad);
    grad = out_layer3.backward(grad);
    grad = relu.backward(grad);
    grad = h_layer2.backward(grad);
    grad = relu.backward(grad);
    grad = in_layer1.backward(grad);
}
*/

function nn_forward(x = []) {
    x = layer1.forward(x);
    x = relu.forward(x);
    x = layer2.forward(x);
    x = relu.forward(x);
    x = layer3.forward(x);
    x = relu.forward(x);
    x = layer4.forward(x);
    x = sigmoide.forward(x);
    return x;
}

async function nn_backward(input, target) {
    let grad = optimizer.loss_gradient(input, target);
        
    grad = sigmoide.backward(grad);
    grad = layer4.backward(grad);
    grad = relu.backward(grad);
    grad = layer3.backward(grad);
    grad = relu.backward(grad);
    grad = layer2.backward(grad);
    grad = relu.backward(grad);
    grad = layer1.backward(grad);
}

init()
// document.addEventListener('DOMContentLoaded', () => {init()});


