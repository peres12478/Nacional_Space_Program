// Cada selector corresponde a una pieza visual independiente. Nunca se anima
// simultaneamente un padre y su hijo: asi no se duplican las transformaciones.
const PIEZAS = [
    '.brand-icon', '.brand > .nsp-launch-button', '.brand > .nsp-tesseract-link', '.brand > span', '.header-user > *', '.panel-nav > *',
    '.intro-copy > *', '.intro-footer > *', '.content-inner > :not(app-formulario-login)',
    'app-formulario-login form > *', '.content > footer', '.panel-footer > *',
    '.page-heading > *', '.mission-copy > *', '.metric-card', '.section-heading > *',
    '.details > div', '.screen-top > *', '.screen-bottom > *', '.controls > *',
    '.info-strip', '.panel-content > .message', '.scene-coordinate', '.hole-hint'
].join(',');
const centro = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
export class ViajeAbsorcion {
    escena;
    canvas;
    hue;
    cambiarFase;
    alCambiarTamano;
    animaciones = [];
    doc;
    win;
    detenido = false;
    frame = 0;
    ctx = null;
    ancho = 0;
    alto = 0;
    scrollX;
    scrollY;
    reducir;
    onResize = () => this.alCambiarTamano();
    constructor(escena, canvas, hue, cambiarFase, alCambiarTamano) {
        this.escena = escena;
        this.canvas = canvas;
        this.hue = hue;
        this.cambiarFase = cambiarFase;
        this.alCambiarTamano = alCambiarTamano;
        this.doc = escena.ownerDocument;
        this.win = this.doc.defaultView;
        this.scrollX = this.win.scrollX;
        this.scrollY = this.win.scrollY;
        this.reducir = this.win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    async iniciar() {
        if (this.detenido)
            return;
        this.doc.documentElement.classList.add('horizon-voyage');
        this.escena.classList.add('voyage-source');
        this.win.addEventListener('resize', this.onResize);
        const horizonte = this.escena.querySelector('.event-horizon');
        if (!horizonte || this.reducir || !this.escena.animate) {
            this.cambiarFase('final');
            return;
        }
        const rect = horizonte.getBoundingClientRect();
        const destino = centro(rect);
        this.ancho = this.win.innerWidth;
        this.alto = this.win.innerHeight;
        this.cambiarFase('absorcion');
        const candidatos = Array.from(this.doc.querySelectorAll(PIEZAS))
            .filter(el => !el.closest('dialog') && !el.parentElement?.closest(PIEZAS));
        const piezas = candidatos.map(el => ({ el, r: el.getBoundingClientRect() }))
            .filter(({ el, r }) => r.width > 0 && r.height > 0 && r.right > 0 && r.bottom > 0 &&
            r.left < this.ancho && r.top < this.alto && this.win.getComputedStyle(el).visibility !== 'hidden')
            .map(p => ({ ...p, distancia: Math.hypot(centro(p.r).x - destino.x, centro(p.r).y - destino.y) }))
            .sort((a, b) => a.distancia - b.distancia);
        this.particulas(destino);
        // La atraccion empieza por las piezas cercanas. Las mas lejanas llegan
        // despues, describiendo arcos y perdiendo escala hasta entrar en el centro.
        const intervalo = Math.min(105, 1900 / Math.max(1, piezas.length - 1));
        const vuelos = piezas.map(({ el, r, distancia }, i) => {
            const p = centro(r);
            const dx = destino.x - p.x, dy = destino.y - p.y;
            const signo = i % 2 === 0 ? 1 : -1;
            const arco = Math.min(135, distancia * .24) * signo;
            const px = -dy / Math.max(distancia, 1) * arco;
            const py = dx / Math.max(distancia, 1) * arco;
            const base = this.win.getComputedStyle(el).transform;
            const origen = base === 'none' ? '' : ` ${base}`;
            const t = (x, y, giro, escala) => `translate(${x}px, ${y}px) rotate(${giro}deg) scale(${escala})${origen}`;
            return this.animar(el, [
                { transform: t(0, 0, 0, 1), opacity: 1, offset: 0 },
                { transform: t(dx * .06 - px * .12, dy * .06 - py * .12, -5 * signo, 1.01), opacity: 1, offset: .16 },
                { transform: t(dx * .46 + px, dy * .46 + py, 34 * signo, .82), opacity: 1, offset: .53 },
                { transform: t(dx * .87 + px * .34, dy * .87 + py * .34, 105 * signo, .35), opacity: .85, offset: .82 },
                { transform: t(dx, dy, 245 * signo, .012), opacity: 0, offset: 1 }
            ], { duration: 1450 + Math.min(700, distancia * .8), delay: i * intervalo, fill: 'both', easing: 'cubic-bezier(.45,.02,.78,.93)' });
        });
        await Promise.all(vuelos);
        if (this.detenido)
            return;
        // Solo despues de la ultima pieza cae el observador. Se acerca la escena
        // original (con su color y escala) hasta que su nucleo cubre todo el viewport.
        this.cambiarFase('caida');
        this.escena.classList.add('voyage-falling');
        this.pararParticulas();
        const escenaRect = this.escena.getBoundingClientRect();
        const ox = destino.x - escenaRect.left, oy = destino.y - escenaRect.top;
        const dx = this.ancho / 2 - destino.x, dy = this.alto / 2 - destino.y;
        const escalaFinal = Math.max(18, Math.hypot(this.ancho, this.alto) * 2.2 / Math.max(1, Math.min(rect.width, rect.height)));
        const origen = `${ox}px ${oy}px`;
        await this.animar(this.escena, [
            { transform: 'translate(0px,0px) scale(1)', transformOrigin: origen, offset: 0 },
            { transform: `translate(${dx * .5}px,${dy * .5}px) rotate(4deg) scale(1.45)`, transformOrigin: origen, offset: .35 },
            { transform: `translate(${dx}px,${dy}px) rotate(-8deg) scale(4)`, transformOrigin: origen, offset: .67 },
            { transform: `translate(${dx}px,${dy}px) rotate(-16deg) scale(${escalaFinal})`, transformOrigin: origen, offset: 1 }
        ], { duration: 2450, easing: 'cubic-bezier(.38,.01,.73,.95)', fill: 'both' });
        if (!this.detenido)
            this.cambiarFase('final');
    }
    animar(el, frames, opciones) {
        const a = el.animate(frames, opciones);
        this.animaciones.push(a);
        return a.finished.catch(() => undefined);
    }
    // Estelas de polvo que se curvan hacia el centro real del agujero negro.
    particulas(destino) {
        const dpr = Math.min(1.5, this.win.devicePixelRatio || 1);
        this.canvas.width = Math.round(this.ancho * dpr);
        this.canvas.height = Math.round(this.alto * dpr);
        const ctx = this.canvas.getContext('2d');
        if (!ctx)
            return;
        this.ctx = ctx;
        ctx.scale(dpr, dpr);
        const alcance = Math.hypot(this.ancho, this.alto) * .8;
        const inicio = this.win.performance.now();
        const dibujar = (ahora) => {
            if (this.detenido)
                return;
            const tiempo = (ahora - inicio) / 1000;
            ctx.clearRect(0, 0, this.ancho, this.alto);
            for (let i = 0; i < 64; i++) {
                const velocidad = .22 + (i % 9) * .021;
                const p = (tiempo * velocidad + (i * .6180339) % 1) % 1;
                const angulo = i * 2.399963;
                const punto = (progreso) => {
                    const radio = alcance * Math.pow(1 - progreso, 1.55) * (.45 + (i % 13) / 13 * .55);
                    const giro = angulo + progreso * 3.8;
                    return { x: destino.x + Math.cos(giro) * radio, y: destino.y + Math.sin(giro) * radio * .85 };
                };
                const a = punto(Math.max(0, p - .025)), b = punto(p);
                const opacidad = Math.sin(p * Math.PI) * (.15 + (i % 5) * .08) * Math.min(1, tiempo * 2);
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.strokeStyle = `hsla(${(32 + this.hue) % 360}, 95%, ${i % 4 === 0 ? 88 : 66}%, ${opacidad})`;
                ctx.lineWidth = i % 7 === 0 ? 2 : 1;
                ctx.stroke();
            }
            this.frame = this.win.requestAnimationFrame(dibujar);
        };
        this.frame = this.win.requestAnimationFrame(dibujar);
    }
    pararParticulas() {
        this.win.cancelAnimationFrame(this.frame);
        this.frame = 0;
        this.ctx?.clearRect(0, 0, this.ancho, this.alto);
    }
    /** Cancelar devuelve cada nodo a su estilo y posicion originales. */
    cancelar() {
        if (this.detenido)
            return;
        this.detenido = true;
        this.pararParticulas();
        for (const a of this.animaciones)
            a.cancel();
        this.animaciones.length = 0;
        this.escena.classList.remove('voyage-source', 'voyage-falling');
        this.doc.documentElement.classList.remove('horizon-voyage');
        this.win.removeEventListener('resize', this.onResize);
        this.win.scrollTo(this.scrollX, this.scrollY);
    }
}
