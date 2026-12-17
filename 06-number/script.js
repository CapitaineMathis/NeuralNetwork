//import { csv } from "./file_manager.js";
import { Layer, ReLu, Sigmoid, Optimizer } from "./nn.js";

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d", { willReadFrequently: true });
ctx.imageSmoothingEnabled = false;

let layer1 = new Layer(784, 128);
let layer2 = new Layer(128, 64);
let layer3 = new Layer(64, 32);
let layer4 = new Layer(32, 10);

let relu = new ReLu();
let sigmoide = new Sigmoid();

charge_weight();

canvas.width = 28;
canvas.height = 28;
const hint_text = document.getElementById('hint');
const reset_btn = document.getElementById('reset');

canvas.addEventListener("mousemove", (e) => {
  if (e.buttons !== 1) return;

  const rect = canvas.getBoundingClientRect();

  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;

  // 28x28
  const pixelX = Math.floor((mouseX / rect.width) * canvas.width);
  const pixelY = Math.floor((mouseY / rect.height) * canvas.height);

  // draw
  ctx.fillStyle = "#000000";
  // ctx.fillRect(pixelX, pixelY, 1, 1);
  drawSoftBrush(ctx, pixelX, pixelY, 2, 0.5);

  let data = getMatrix(ctx, 28, 28)
  data = data.flat().map(x => x / 255);
  const x = nn_forward(data);
  
  const hint = x.indexOf(Math.max(...x));
  hint_text.innerText = hint;

});

reset_btn.addEventListener("click", (e) => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  hint_text.innerText = "";
});

function getMatrix(ctx, width, height) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  const matrix = [];

  //console.log(data)

  for (let y = 0; y < height; y++) {
    const row = [];
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const a = data[i + 3]; // a

      //if (a > 0) console.log(r, g, b, a)

      // 0-255 -> 0-1
      const alpha = a / 255;
      // round -> 0.01
      const value = Math.round(a * 100) / 100;

      row.push(value);
      // row.push(a);
    }
    matrix.push(row);
  }

  return matrix;
}

function drawSoftBrush(ctx, centerX, centerY, radius, maxAlpha) {
  centerX = Math.floor(centerX);
  centerY = Math.floor(centerY);

  for (let x = centerX - radius; x <= centerX + radius; x++) {
    for (let y = centerY - radius; y <= centerY + radius; y++) {
      const dx = x - centerX;
      const dy = y - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance <= radius) {
        let intensity = 1 - distance / radius;

        let alpha = intensity * maxAlpha;

        ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;

        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

async function charge_weight() {
  try {
    const response = await fetch("../weight_2.json");
    const data = await response.json();

    layer1.import_parameters(data.layer1);
    layer2.import_parameters(data.layer2);
    layer3.import_parameters(data.layer3);
    layer4.import_parameters(data.layer4);
  } catch (erreur) {
    console.error(erreur);
  }
}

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


