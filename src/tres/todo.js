// Todo lo que depende de Three.js, en un solo paquete que se pide después.
import * as THREE from 'three';

export { crearPelicula } from '../escenas/pelicula.js';
export { crearCierre } from '../escenas/cierre.js';
export { crearTaller } from '../escenas/taller.js';
export { crearViaje } from '../escenas/viaje.js';

export function crearRender() {
  const render = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  render.shadowMap.enabled = true;
  render.shadowMap.type = THREE.PCFShadowMap;
  return render;
}
