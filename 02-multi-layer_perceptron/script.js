

const lr = 0.05; // learning rate

// all layer
const couche1 = new Layer(2, 4);
const relu = new ReLu();
const couche2 = new Layer(4, 1);
const sigmoide = new Sigmoid();



// lr + training
couche1.setLearning_rate(lr);
couche2.setLearning_rate(lr);

const optimizer = new Optimizer(lr);



// init les paramètre
couche1.init_parameters('relu');
couche2.init_parameters('sigmoid');



const X = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1]
];
const Y = [
    [0],
    [1],
    [1],
    [0]
];


// répétition
const epochs = 10000;


for (let epoch = 0; epoch < epochs; epoch++) {
    let total_loss = 0;

    for (let i = 0; i < X.length; i++) {
        let input = X[i];
        let target = Y[i];

        
        let out1 = couche1.forward(input);
        let out_relu = relu.forward(out1);
        let out2 = couche2.forward(out_relu);
        let prediction = sigmoide.forward(out2);

        
        total_loss += optimizer.loss(prediction, target);

        
        
        let grad = optimizer.loss_gradient(prediction, target);
        
        grad = sigmoide.backward(grad);
        grad = couche2.backward(grad);
        grad = relu.backward(grad);
        grad = couche1.backward(grad);
    }

    // Affichage
    if ((epoch + 1) % 1000 === 0) {
        console.log(`Epoch ${epoch + 1} - Perte : ${(total_loss / 4).toFixed(4)}`);
    }
}

for (let i = 0; i < X.length; i++) {
    let out1 = couche1.forward(X[i]);
    let out_relu = relu.forward(out1);
    let out2 = couche2.forward(out_relu);
    let prediction = sigmoide.forward(out2);
    
    console.log(`Entrée : [${X[i]}] -> Prédiction : ${Math.round(prediction[0].toFixed(4))} (Cible : ${Y[i]})`);
}

