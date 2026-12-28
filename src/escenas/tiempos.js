// Momentos del scroll (0 a 1). Los usan la película 3D y los textos.
import { CAMADA } from '../datos.js';

export const T = {
  portada: [0, .08],
  pepa: [.1, .36],
  entrar: [.36, .45],
  vuelo: [.45, .93],
  paradas: CAMADA.map((_, i) => .5 + i * .085),
  fin: .93,
};
