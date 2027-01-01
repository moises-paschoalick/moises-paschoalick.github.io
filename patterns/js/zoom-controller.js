// O zoom muda a largura da imagem dentro de um quadro com rolagem nativa.
// Assim, no celular, o toque na imagem continua rolando a página.
class ImageZoomController {
    constructor(container, img) {
        this.container = container;
        this.img = img;
        this.scale = 1;
        this.drag = null;
        this.moved = false;
        this.setupEvents();
    }

    setupEvents() {
        this.img.addEventListener('dragstart', event => event.preventDefault());

        // Toque ou clique: amplia no ponto escolhido; de novo, volta ao tamanho original
        this.img.addEventListener('click', event => {
            if (this.moved) return;
            this.setScale(this.scale > 1 ? 1 : 2.5, event.clientX, event.clientY);
        });

        // Arrastar com o mouse; no toque, a rolagem é a do próprio navegador
        this.img.addEventListener('pointerdown', event => {
            this.moved = false;
            if (event.pointerType !== 'mouse' || event.button !== 0 || this.scale === 1) return;
            this.drag = { x: event.clientX, y: event.clientY };
            this.img.setPointerCapture(event.pointerId);
        });
        this.img.addEventListener('pointermove', event => {
            if (!this.drag) return;
            const dx = event.clientX - this.drag.x;
            const dy = event.clientY - this.drag.y;
            if (!this.moved && Math.hypot(dx, dy) < 5) return;
            this.moved = true;
            this.drag = { x: event.clientX, y: event.clientY };
            this.container.scrollLeft -= dx;
            this.scrollVertically(-dy);
        });
        const stop = () => { this.drag = null; };
        this.img.addEventListener('pointerup', stop);
        this.img.addEventListener('pointercancel', stop);
    }

    scrollVertically(amount) {
        const area = this.container.closest('.content-area');
        if (area && area.scrollHeight > area.clientHeight && getComputedStyle(area).overflowY === 'auto') {
            area.scrollTop += amount;
        } else {
            window.scrollBy(0, amount);
        }
    }

    setScale(scale, x, y) {
        const next = Math.min(Math.max(1, scale), 5);
        const frame = this.container.getBoundingClientRect();
        const before = this.img.getBoundingClientRect();
        x ??= frame.left + frame.width / 2;
        y ??= Math.min(Math.max(window.innerHeight / 2, before.top), before.bottom);
        const relativeX = (x - before.left) / before.width;
        const relativeY = (y - before.top) / before.height;

        this.scale = next < 1.01 ? 1 : next;
        this.img.style.width = this.scale * 100 + '%';
        this.img.style.cursor = this.scale > 1 ? 'grab' : '';

        // Mantém o mesmo ponto da imagem sob o dedo
        let after = this.img.getBoundingClientRect();
        this.container.scrollLeft += after.left + relativeX * after.width - x;
        after = this.img.getBoundingClientRect();
        this.scrollVertically(after.top + relativeY * after.height - y);
    }

    zoom(factor) {
        this.setScale(this.scale * factor);
    }

    reset() {
        this.setScale(1);
    }
}

window.initZoomController = (containerId, imgId) =>
    new ImageZoomController(document.getElementById(containerId), document.getElementById(imgId));
