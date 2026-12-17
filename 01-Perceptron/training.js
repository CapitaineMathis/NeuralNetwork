import { Drawer } from "./drawer.js";

export class Point {
    constructor(x, y, label = 0) {
        this.x = x;
        this.y = y;
        this.bias = 1;
        this.label = label;
    }

    static createRandom(targetFunction) {
        const x = Math.random() * 2 - 1;
        const y = Math.random() * 2 - 1;
        const label = targetFunction(x) > y ? 1 : -1;
        
        return new Point(x, y, label);
    }

    pixelX() {
        return (this.x + 1) * Drawer.canvas.width / 2;
    }

    pixelY() {
        return (1 - this.y) * Drawer.canvas.height / 2;
    }

    show() {
        Drawer.circle(
            this.pixelX(), 
            this.pixelY(), 
            4, 
            true, 
            1, 
            this.label === 1 ? 'white' : 'black',
            'black'
        );
    }
}