// Todo lo editable del sitio: flores, ramos, precios y sucursales.
// Precios en pesos mexicanos. Marca ficticia de demostración.

export const PALETA = {
  cachete: '#F7A6C3', tallo: '#0F3D2E', talco: '#FFF8EC', polen: '#FBE5A0',
  rocio: '#BDE5D5', betabel: '#7C1338', amapola: '#F0633E',
};

// Colores de flor (tomados de las imágenes del catálogo)
export const TINTES = {
  blanco: '#F4EFE4', amarillo: '#F0C440', rosa: '#EC7FAE', rojo: '#A8102F', durazno: '#EFB08A',
  naranja: '#F0633E', lila: '#B59BDB', morado: '#7A4AA6', betabel: '#7C1338', azul: '#94B3E6',
  coral: '#F27767', verde: '#AFC766', crema: '#F1DFBB',
};

export const TAMANOS = [
  { id: 'brote', nombre: 'Brote', flores: 1, armado: 40, medida: 30, patron: 'rayas' },
  { id: 'boton', nombre: 'Botón', flores: 3, armado: 60, medida: 35, patron: 'vivero' },
  { id: 'flor', nombre: 'Flor', flores: 6, armado: 90, medida: 42, patron: 'colcha' },
  { id: 'jardin', nombre: 'Jardín', flores: 10, armado: 140, medida: 50, patron: 'confeti' },
];

export const NIVELES = [
  { id: 'basico', nombre: 'Básicos' },
  { id: 'clasico', nombre: 'Clásicos' },
  { id: 'premium', nombre: 'Premium' },
];

const f = (id, nombre, nivel, precio, colores, texto) => ({ id, nombre, nivel, precio, colores: colores.split(' '), texto });

// El primer color es el que se muestra primero.
export const FLORES = [
  f('margarita', 'Margarita', 'basico', 25, 'blanco amarillo', 'Alegre y ligera. Rinde mucho.'),
  f('clavel', 'Clavel', 'basico', 20, 'rosa rojo blanco durazno', 'Rizado y muy aguantador.'),
  f('crisantemo', 'Crisantemo', 'basico', 30, 'amarillo blanco verde', 'Redondo y lleno. Hace volumen.'),
  f('gerbera', 'Gerbera', 'basico', 35, 'naranja rosa rojo amarillo', 'Color directo, cara grande.'),
  f('girasol', 'Girasol', 'basico', 45, 'amarillo', 'Uno solo ya es un ramo.'),
  f('alstroemeria', 'Alstroemeria', 'basico', 30, 'rosa naranja blanco lila', 'Varias flores en cada tallo.'),
  f('rosa', 'Rosa', 'clasico', 45, 'rojo rosa blanco durazno', 'La que nunca se discute.'),
  f('tulipan', 'Tulipán', 'clasico', 50, 'rosa amarillo rojo morado', 'Sigue creciendo en el florero.'),
  f('lisianthus', 'Lisianthus', 'clasico', 55, 'lila blanco rosa', 'Parece rosa, pero de seda.'),
  f('lirio', 'Lirio', 'clasico', 70, 'blanco rosa naranja', 'Grande y perfumado.'),
  f('dalia', 'Dalia', 'clasico', 65, 'betabel rosa naranja', 'Pétalos en orden perfecto.'),
  f('amapola', 'Amapola de Islandia', 'clasico', 60, 'betabel naranja amarillo blanco', 'La cara de la marca: Pepa.'),
  f('ranunculo', 'Ranúnculo', 'premium', 80, 'durazno rosa blanco', 'Cien pétalos en una bolita.'),
  f('anemona', 'Anémona', 'premium', 85, 'blanco morado rojo', 'Centro oscuro, muy de foto.'),
  f('hortensia', 'Hortensia', 'premium', 130, 'azul rosa blanco', 'Una cabeza llena medio ramo.'),
  f('peonia', 'Peonía', 'premium', 180, 'rosa coral blanco', 'Grande, suave y muy llena.'),
  f('orquidea', 'Orquídea', 'premium', 160, 'blanco rosa morado', 'Precio por vara chica.'),
  f('protea', 'Protea', 'premium', 210, 'rosa crema', 'Escultural. Se seca y se guarda.'),
];

const c = (id, nombre, tipo, precio, texto) => ({ id, nombre, tipo, precio, texto });
export const COMPANIA = [
  c('nube', 'Nube', 'acompanante', 35, 'Blanca y vaporosa'),
  c('craspedia', 'Craspedia', 'acompanante', 20, 'Bolitas amarillas'),
  c('lavanda', 'Lavanda', 'acompanante', 30, 'Aroma y altura'),
  c('statice', 'Statice', 'acompanante', 25, 'Morado que no se apaga'),
  c('eucalipto', 'Eucalipto', 'follaje', 30, 'Hoja redonda, verde gris'),
  c('ruscus', 'Ruscus', 'follaje', 20, 'Hoja firme y brillante'),
  c('helecho', 'Helecho', 'follaje', 15, 'Base clásica y tupida'),
  c('olivo', 'Olivo', 'follaje', 35, 'Hoja fina, muy elegante'),
];
export const MAX_MANOJOS = 3;

export const SUGERENCIAS = [
  { con: (ids) => ids.includes('rosa'), sugiere: 'nube', texto: 'Nube con rosas' },
  { con: (ids, col) => col.includes('naranja') || col.includes('amarillo'), sugiere: 'craspedia', texto: 'Craspedia con naranjas y amarillos' },
  { con: (ids, col) => col.includes('lila'), sugiere: 'lavanda', texto: 'Lavanda con lilas' },
  { con: (ids) => ids.includes('peonia'), sugiere: 'olivo', texto: 'Olivo con peonías' },
];

export const PAPELES = [
  { id: 'kraft', nombre: 'Kraft', linea: 'Papel kraft', precio: 0, texto: 'El de siempre. Aguanta y se recicla.' },
  { id: 'seda', nombre: 'Seda', linea: 'Papel de seda', precio: 15, texto: 'Ligero, va por dentro o en capas.' },
  { id: 'liso', nombre: 'Liso', linea: 'Papel liso de color', precio: 25, texto: 'Seis colores de la paleta.', colores: true },
  { id: 'estampado', nombre: 'Estampado', linea: 'Papel estampado', precio: 35, texto: 'Cuatro patrones de la casa.', patrones: true },
  { id: 'coreano', nombre: 'Coreano mate', linea: 'Papel coreano mate', precio: 45, texto: 'Mate y resistente al agua.', colores: true },
  { id: 'panoleta', nombre: 'Pañoleta', linea: 'Pañoleta de tela', precio: 120, texto: 'Se queda como pañoleta.' },
];
export const COLORES_PAPEL = ['cachete', 'tallo', 'polen', 'rocio', 'betabel', 'talco'];
export const PATRONES = [
  { id: 'rayas', nombre: 'Rayas' }, { id: 'vivero', nombre: 'Vivero' },
  { id: 'colcha', nombre: 'Colcha' }, { id: 'confeti', nombre: 'Confeti' },
];

export const LISTONES = [
  { id: 'algodon', nombre: 'Algodón', precio: 0, texto: 'El de la casa, mate y suave' },
  { id: 'satin', nombre: 'Satín', precio: 15, texto: 'Con brillo, 2.5 cm' },
  { id: 'terciopelo', nombre: 'Terciopelo', precio: 30, texto: 'Grueso, recomendado para ramos premium' },
];
export const COLORES_LISTON = ['betabel', 'cachete', 'tallo', 'polen', 'talco'];

export const EXTRAS = [
  { id: 'tarjeta', nombre: 'Tarjeta escrita a mano', precio: 25 },
  { id: 'florero', nombre: 'Florero de vidrio', precio: 180 },
  { id: 'chocolates', nombre: 'Chocolates', precio: 120 },
  { id: 'caja', nombre: 'Caja sorpresa', precio: 150 },
];

const r = (id, nombre, nivel, tam, texto, flores, compania, papel, liston) => ({ id, nombre, nivel, tam, texto, flores, compania, papel, liston });
// flores: [flor, color, cantidad] · compania: [id, manojos] · papel: [id, color o patrón] · liston: color (algodón)
export const RAMOS = [
  r('sole', 'Sole', 'basico', 'brote', 'Un sol de bolsillo. Para decir gracias sin hacer discurso.', [['girasol', 'amarillo', 1]], [['ruscus', 1]], ['kraft'], 'betabel'),
  r('nina', 'Nina', 'basico', 'boton', 'Sencilla y bien peinada. Cabe en cualquier escritorio.', [['margarita', 'blanco', 3]], [['nube', 1], ['helecho', 1]], ['kraft'], 'cachete'),
  r('memo', 'Memo', 'basico', 'flor', 'El clavel regresó y viene de rayas.', [['clavel', 'rosa', 6]], [['statice', 1], ['ruscus', 1]], ['estampado', 'rayas'], 'tallo'),
  r('pita', 'Pita', 'basico', 'flor', 'Naranja, redonda y de buen humor desde temprano.', [['gerbera', 'naranja', 6]], [['craspedia', 2], ['ruscus', 1]], ['liso', 'rocio'], 'betabel'),
  r('rosa-maria', 'Rosa María', 'clasico', 'flor', 'Las rosas de siempre, sin el moño de siempre.', [['rosa', 'rojo', 6]], [['nube', 1], ['eucalipto', 1]], ['liso', 'betabel'], 'cachete'),
  r('tulia', 'Tulia', 'clasico', 'jardin', 'Diez tulipanes que mañana van a estar más altos.', [['tulipan', 'rosa', 10]], [['ruscus', 2]], ['liso', 'polen'], 'betabel'),
  r('ines', 'Inés', 'clasico', 'flor', 'Lila, rosa y un poco de lavanda. Huele a domingo.', [['lisianthus', 'lila', 3], ['rosa', 'rosa', 3]], [['lavanda', 2], ['eucalipto', 1]], ['coreano', 'cachete'], 'tallo'),
  r('pepa', 'Pepa', 'clasico', 'flor', 'La protagonista. Llega con los ojos bien abiertos.', [['amapola', 'naranja', 4], ['dalia', 'betabel', 2]], [['craspedia', 2], ['ruscus', 1]], ['estampado', 'vivero'], 'betabel'),
  r('celeste', 'Celeste', 'premium', 'flor', 'Tres nubes azules y tres rosas que las acompañan.', [['hortensia', 'azul', 3], ['rosa', 'rosa', 3]], [['eucalipto', 1]], ['coreano', 'talco'], 'tallo'),
  r('ana', 'Ana', 'premium', 'jardin', 'Blanco, durazno y centros oscuros. Muy de foto.', [['anemona', 'blanco', 5], ['ranunculo', 'durazno', 5]], [['olivo', 1], ['eucalipto', 1]], ['coreano', 'tallo'], 'polen'),
  r('leonor', 'Leonor', 'premium', 'flor', 'Seis peonías y nada más. No hace falta.', [['peonia', 'rosa', 6]], [['olivo', 1]], ['coreano', 'cachete'], 'betabel'),
  r('reina', 'Reina', 'premium', 'jardin', 'Para cuando la noticia es grande. La pañoleta se queda.', [['protea', 'rosa', 2], ['peonia', 'rosa', 3], ['orquidea', 'blanco', 2], ['ranunculo', 'durazno', 3]], [['eucalipto', 2]], ['panoleta'], 'betabel'),
];

export const NOTA_TEMPORADA = 'Las flores de temporada, como peonía, tulipán y protea, pueden cambiar de precio o sustituirse por una parecida. Siempre se avisa antes de cobrar.';
export const AVISO_GATOS = '¿Hay gatos en casa? No elijas lirios: son muy tóxicos para ellos, incluso el polen.';
export const INCLUYE = 'Armado a mano, listón de algodón, sobre de alimento para flores, pulsera con la hora de corte y acta de nacimiento.';
export const HORA_CORTE = '6:40 am';

export const ENVIO = { ciudad: 'San Luis Potosí', precio: 90 };
// Bloques de entrega y recolección: [desde, hasta]
export const BLOQUES = [[10, 12], [12, 14], [14, 16], [16, 18], [18, 19]];
export const HORARIO = 'Lunes a domingo, de 10 a 19 h';
export const ZONA_HORARIA = 'America/Mexico_City';

export const SUCURSALES = [
  { id: 'jardin', nombre: 'Bloom Baby Jardín', calle: 'Calle del Primer Brote 640, Col. Los Botones', cp: 'C.P. 00000, San Luis Potosí, S.L.P.' },
  { id: 'invernadero', nombre: 'Bloom Baby Invernadero', calle: 'Avenida de los Pétalos 18, Col. Flor de Papel', cp: 'C.P. 00000, San Luis Potosí, S.L.P.' },
];

export const CAMADA = [
  { nombre: 'Pepa', flor: 'amapola', color: 'betabel', especie: 'Amapola', frase: 'La protagonista.' },
  { nombre: 'Nena', flor: 'margarita', color: 'amarillo', especie: 'Margarita', frase: 'Alegra lo serio.' },
  { nombre: 'Lola', flor: 'cosmos', color: 'blanco', especie: 'Cosmos', frase: 'Para fondos oscuros.' },
  { nombre: 'Nona', flor: 'dalia', color: 'betabel', especie: 'Dalia', frase: 'La elegante.' },
  { nombre: 'Tito', flor: 'tulipan', color: 'rosa', especie: 'Tulipán', frase: 'Marca filas y bordes.' },
];
