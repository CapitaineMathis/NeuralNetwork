import { csv } from "./file_manager.js";




async function init() {
    // const train = new csv('../mnist/train.csv');
    const test = new csv('../mnist/test.csv');


    // await train.ready;
    //await test.ready;

    console.log("test")
    try {
        const data = await test.getMatrixAndLabel(0);
        console.log("Label :", data.label);
        console.log("Matrice 28x28 :", data.matrix);
    } catch (err) {
        console.error(err);
    }
}


document.addEventListener('DOMContentLoaded', () => {init()});