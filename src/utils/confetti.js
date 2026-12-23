export function fireConfetti() {
    const canvas = document.createElement('canvas');
    canvas.style.position = 'fixed';
    canvas.style.inset = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '9999';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const colors = ['#facc15', '#38bdf8', '#a855f7', '#4ade80', '#fb7185', '#f97316'];

    const particles = Array.from({ length: 130 }, () => ({
        x: canvas.width / 2 + (Math.random() - 0.5) * 160,
        y: canvas.height / 2,
        vx: (Math.random() - 0.5) * 18,
        vy: Math.random() * -16 - 5,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 14,
        opacity: 1,
    }));

    let frame;
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let alive = 0;

        particles.forEach((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.42; // gravity
            p.vx *= 0.985;
            p.rotation += p.vRot;
            p.opacity -= 0.012;

            if (p.opacity > 0) {
                alive++;
                ctx.save();
                ctx.globalAlpha = p.opacity;
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
                ctx.restore();
            }
        });

        if (alive > 0) {
            frame = requestAnimationFrame(animate);
        } else {
            cancelAnimationFrame(frame);
            canvas.remove();
        }
    }

    animate();
}