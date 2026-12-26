"""Saca logo, imágenes y máscaras de los dos PDF.
Uso: python -X utf8 herramientas/extraer.py <book.pdf> <catalogo.pdf> <carpeta_temporal>
"""
import io, json, os, sys
import pymupdf
from PIL import Image, ImageFilter

BOOK, CAT, TMP = sys.argv[1:4]
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(RAIZ, 'public', 'img')
os.makedirs(IMG, exist_ok=True)
os.makedirs(TMP, exist_ok=True)
book, cat = pymupdf.open(BOOK), pymupdf.open(CAT)


# ---------- logotipos en vector (catálogo) ----------
def ruta(dibujo):
    d, ultimo = [], None
    f = lambda p: f'{p.x:.2f} {p.y:.2f}'
    for it in dibujo['items']:
        if it[0] == 're':
            r = it[1]
            d.append(f'M{r.x0:.2f} {r.y0:.2f}H{r.x1:.2f}V{r.y1:.2f}H{r.x0:.2f}Z')
            ultimo = None
            continue
        ini = it[1]
        if ultimo is None or abs(ini.x - ultimo.x) > .01 or abs(ini.y - ultimo.y) > .01:
            if d and not d[-1].endswith('Z'):
                d.append('Z')
            d.append(f'M{f(ini)}')
        if it[0] == 'l':
            d.append(f'L{f(it[2])}')
            ultimo = it[2]
        elif it[0] == 'c':
            d.append(f'C{f(it[2])} {f(it[3])} {f(it[4])}')
            ultimo = it[4]
    d.append('Z')
    return ''.join(d)


logos = {}
for nombre, pagina in (('v', 0), ('h', cat.page_count - 1)):
    curvos = [x for x in cat[pagina].get_drawings() if len(x['items']) > 100]
    x = curvos[0]
    r = x['rect']
    logos[nombre] = {'caja': [round(r.x0, 2), round(r.y0, 2), round(r.width, 2), round(r.height, 2)],
                     'd': ruta(x), 'evenOdd': bool(x.get('even_odd'))}
json.dump(logos, open(os.path.join(TMP, 'logos.json'), 'w'))


# ---------- imágenes del catálogo ----------
def imagenes(pagina):
    p = cat[pagina - 1]
    infos = sorted(p.get_image_info(xrefs=True), key=lambda i: (round(i['bbox'][1] / 40), i['bbox'][0]))
    for i in infos:
        if i['xref']:
            im = Image.open(io.BytesIO(cat.extract_image(i['xref'])['image'])).convert('RGB')
        else:  # imagen en línea: se rasteriza su caja a la resolución original
            r = pymupdf.Rect(i['bbox'])
            z = i['width'] / r.width
            px = p.get_pixmap(matrix=pymupdf.Matrix(z, z), clip=r)
            im = Image.frombytes('RGB', (px.width, px.height), px.samples)
        yield im


def guardar(im, nombre, ancho=None, q=86):
    if ancho and im.width > ancho:
        im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
    im.save(os.path.join(IMG, nombre + '.webp'), 'WEBP', quality=q, method=6)


grupos = {
    3: ['ramo-sole', 'ramo-nina'], 4: ['ramo-memo', 'ramo-pita'], 5: ['ramo-rosa-maria', 'ramo-tulia'],
    6: ['ramo-ines', 'ramo-pepa'], 7: ['ramo-celeste', 'ramo-ana'], 8: ['ramo-leonor', 'ramo-reina'],
    11: ['flor-margarita', 'flor-clavel', 'flor-crisantemo', 'flor-gerbera', 'flor-girasol', 'flor-alstroemeria'],
    12: ['flor-rosa', 'flor-tulipan', 'flor-lisianthus', 'flor-lirio', 'flor-dalia', 'flor-amapola'],
    13: ['flor-ranunculo', 'flor-anemona', 'flor-hortensia', 'flor-peonia', 'flor-orquidea', 'flor-protea'],
    14: ['flor-nube', 'flor-craspedia', 'flor-lavanda', 'flor-statice', 'flor-eucalipto', 'flor-ruscus', 'flor-helecho', 'flor-olivo'],
}
for pag, nombres in grupos.items():
    ims = list(imagenes(pag))
    assert len(ims) >= len(nombres), (pag, len(ims))
    for im, n in zip(ims, nombres):
        guardar(im, n)


# los papeles tienen máscara: se recortan de la página renderizada (coordenadas de 928 px de ancho)
k = 612 / 928
for i, n in enumerate(['kraft', 'seda', 'liso', 'estampado', 'coreano', 'panoleta']):
    x0, y0 = [68, 338, 609][i % 3], 185 if i < 3 else 492
    px = cat[14].get_pixmap(matrix=pymupdf.Matrix(4, 4), clip=pymupdf.Rect(x0 * k, y0 * k, (x0 + 250) * k, (y0 + 200) * k))
    guardar(Image.frombytes('RGB', (px.width, px.height), px.samples), 'papel-' + n, 480)

# ---------- escenas del book (3840 px) ----------
def pagina_book(n):
    xref = book[n - 1].get_images(full=True)[0][0]
    return Image.open(io.BytesIO(book.extract_image(xref)['image'])).convert('RGB')


def recorte(n, caja):  # caja en coordenadas de 1200 px de ancho
    im = pagina_book(n)
    k = im.width / 1200
    return im.crop(tuple(round(v * k) for v in caja))


guardar(recorte(22, (0, 0, 700, 388)), 'escena-jardin', 1600, 82)
guardar(recorte(22, (0, 395, 345, 675)), 'escena-amapola', 1100)
guardar(recorte(30, (0, 243, 1200, 675)), 'escena-apertura', 1600)
guardar(recorte(3, (0, 202, 1200, 675)), 'escena-botones', 1600)
guardar(recorte(25, (270, 300, 900, 672)), 'escena-caja', 1400)  # sin título ni tapa

# ---------- máscaras para calcar (colores planos del book) ----------
PALETA = {'cachete': (247, 166, 195), 'tallo': (15, 61, 46), 'talco': (255, 248, 236), 'polen': (251, 229, 160),
          'rocio': (189, 229, 213), 'betabel': (124, 19, 56), 'amapola': (240, 99, 62)}


def mascaras(nombre, n, caja, lista):
    im = recorte(n, caja)
    im = im.resize((im.width, im.height), Image.LANCZOS)
    datos = list(im.getdata())
    nombres = list(PALETA)
    cache = {}

    def cerca(c):
        k = (c[0] >> 2, c[1] >> 2, c[2] >> 2)
        if k not in cache:
            cache[k] = min(nombres, key=lambda nm: sum((a - b) ** 2 for a, b in zip(PALETA[nm], c)))
        return cache[k]

    idx = [cerca(c) for c in datos]
    fondo = idx[0]
    capas = []
    for color in nombres:
        area = sum(1 for i in idx if i == color)
        if color == fondo or area < im.width * im.height * .0015:
            continue
        m = Image.new('L', im.size)
        m.putdata([0 if i == color else 255 for i in idx])
        # descarta bordes de antialias: capas que desaparecen al erosionar
        if sum(1 for v in m.filter(ImageFilter.MaxFilter(5)).getdata() if v == 0) < area * .12:
            continue
        m = m.filter(ImageFilter.MinFilter(3))
        f = f'{nombre}-{color}.png'
        m.save(os.path.join(TMP, f))
        capas.append({'color': color, 'archivo': f, 'area': area})
    capas.sort(key=lambda c: -c['area'])
    lista[nombre] = {'ancho': im.width, 'alto': im.height, 'capas': capas}


trazos = {}
for nombre, caja in {
    'pepa': (58, 28, 242, 202), 'nena': (362, 30, 538, 200), 'lola': (662, 28, 838, 204),
    'nona': (962, 26, 1138, 204), 'tito': (95, 362, 205, 545), 'chiqui': (408, 362, 502, 540),
    'rama': (708, 362, 800, 540),
}.items():
    mascaras('camada-' + nombre, 19, caja, trazos)
mascaras('sello', 10, (200, 382, 400, 580), trazos)
mascaras('flor', 10, (815, 398, 985, 560), trazos)
iconos = ['ramos', 'caja', 'entrega', 'horario', 'corte', 'florero', 'tarjeta', 'favoritos', 'riego', 'luz', 'suscripcion', 'tienda']
for i, nombre in enumerate(iconos):
    cx = [161, 336, 512, 687, 863, 1038][i % 6]
    cy = 251 if i < 6 else 457
    mascaras('icono-' + nombre, 21, (cx - 48, cy - 48, cx + 48, cy + 48), trazos)
json.dump(trazos, open(os.path.join(TMP, 'trazos.json'), 'w'))
print('logos', {k: v['caja'] for k, v in logos.items()})
print('imagenes', len(os.listdir(IMG)), 'trazos', len(trazos))
