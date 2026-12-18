/** Solo rutas internas: evita que el enlace del correo redirija a otro sitio. */
export function destinoSeguro(siguiente: string | null): string {
  return siguiente && /^\/(?![/\\])/.test(siguiente) && !siguiente.includes("\\") ? siguiente : "/mis-datos";
}
