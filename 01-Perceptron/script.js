import { Perceptron } from "./perceptron.js";
import { Point } from "./training.js";
import { Drawer } from "./drawer.js";

const canvas = document.getElementById('canvas');
canvas.width = window.innerWidth
canvas.height = window.innerHeight
// canvas.width = 500
// canvas.height = 500


var points = [];

Drawer.init(canvas)
const p = new Perceptron(3);


function targetFunction(x) {
    // y = ax + b
    return 0.3 * x + 0.2;
}


let lastTime = 0;
function frame(timestamp) {
    if (timestamp - lastTime >= 10) {
        lastTime = timestamp;

        // perseptron
        points.push(Point.createRandom(targetFunction))
        const pt = points[points.length - 1]
        pt.show();
        p.train([pt.x, pt.y, pt.bias], pt.label)
        //console.log(p.weights);


        // canvas
        Drawer.clear();
        line();
        points.forEach(pt => pt.show());
        drawDecisionBoundary(p.weights);
    }

    if (points.length > 800) return;
    requestAnimationFrame(frame);
}

function drawDecisionBoundary(weights = []) {
    // y = - (b / w1) - (w0 / w1) * x
    // y = ax + b => -(w0 / w1) * x + ( - (b / w1) )
    const [w0, w1, b] = weights

    const pt1 = new Point(-1, -(b / w1) - (w0 / w1) * -1)
    const pt2 = new Point(1, -(b / w1) - (w0 / w1) * 1)

    Drawer.line(pt1.pixelX(), pt1.pixelY(), pt2.pixelX(), pt2.pixelY(), '#ff4757', 3)
}


function line() {
    Drawer.line(0, canvas.height/2, canvas.width, canvas.height/2, 'gray');
    Drawer.line(canvas.width/2, 0, canvas.width / 2, canvas.height, 'gray');

    const pt1 = new Point(-1, targetFunction(-1))
    const pt2 = new Point(1, targetFunction(1))

    Drawer.line(pt1.pixelX(), pt1.pixelY(), pt2.pixelX(), pt2.pixelY(), '#1e90ff', 3)
}



document.addEventListener('DOMContentLoaded', () => {requestAnimationFrame(frame)});
