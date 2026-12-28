// Al compilar: el logo de la portada va escrito en el HTML y, en producción,
// el CSS va dentro de la página y las dos tipografías principales se precargan.
import marca from '../src/marca.json' with { type: 'json' };
import { PALETA } from '../src/datos.js';

function logo() {
  const l = marca.logos.v;
  const partes = l.d.split(/(?=M)/);
  partes.splice(5, 1); // el hueco en forma de flor de la segunda «o»
  const cx = 329.95, cy = 80.4, R = 8.6, r = 5.6;
  const [vx, vy, vw, vh] = l.caja;
  const pct = (v) => `${v.toFixed(3)}%`;
  const caja = (x, y, w, h) => `left:${pct((x - w / 2 - vx) / vw * 100)};top:${pct((y - h / 2 - vy) / vh * 100)};width:${pct(w / vw * 100)};height:${pct(h / vh * 100)}`;
  const petalos = Array.from({ length: 5 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
    // el desplazamiento va en % del propio pétalo
    const x = Math.cos(a) * R / (2 * r) * 100, y = Math.sin(a) * R / (2 * r) * 100;
    return `<i class="petalo" style="${caja(cx, cy, 2 * r, 2 * r)};--x:${pct(x)};--y:${pct(y)};animation-delay:${(.9 + i * .11).toFixed(2)}s"></i>`;
  }).join('');
  return `<div class="marca-viva"><svg viewBox="${l.caja.join(' ')}" role="img" aria-label="Bloom Baby"><path fill="${PALETA.cachete}" d="${partes.join('')}"/></svg><span class="o-flor" aria-hidden="true"><i class="centro" style="${caja(cx, cy, 6.8, 28)}"></i>${petalos}</span></div>`;
}

export default function portada() {
  return {
    name: 'portada',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.filename.replace(/\\/g, '/').endsWith('/index.html')) return html;
        html = html.replace('id="portada-logo"></div>', () => `id="portada-logo">${logo()}</div>`);
        if (!ctx.bundle) return html;
        html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/g, (_, ruta) =>
          `<style>${String(ctx.bundle[ruta].source).replace(/url\((["']?)\.\//g, 'url($1./assets/')}</style>`);
        const fuentes = Object.keys(ctx.bundle).filter((f) => /(chonburi-latin-400|instrument-sans-latin-wght).*\.woff2$/.test(f));
        return html.replace('</title>', () => `</title>\n  ${fuentes.map((f) => `<link rel="preload" href="./${f}" as="font" type="font/woff2" crossorigin>`).join('\n  ')}`);
      },
    },
  };
}
