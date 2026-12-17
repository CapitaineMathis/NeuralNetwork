export class Drawer {
    static ctx = null;
    static canvas = null;

    static init(canvas) {
        Drawer.canvas = canvas;
        Drawer.ctx = canvas.getContext('2d');
    }

    static line(x1, y1, x2, y2, color = 'black', lineWidth = 1) {
        const ctx = Drawer.ctx;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }

    static circle(x, y, r, fill = false, lineWidth = 1, color = 'black', fillColor = 'white') {
        const ctx = Drawer.ctx;
        ctx.beginPath();
        ctx.strokeStyle = fillColor;
        ctx.lineWidth = lineWidth;
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        if (fill) ctx.fill();
        ctx.stroke();
    }

    static clear() {
        Drawer.ctx.clearRect(0, 0, Drawer.canvas.width, Drawer.canvas.height);
    }
}