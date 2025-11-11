/**
 * Módulo de Constantes (Paradigma Estructurado).
 * Evita el uso de "magic strings" o variables globales.
 * Proporciona una fuente única de verdad para valores fijos.
 */

/**
 * @typedef {'Facil' | 'Media' | 'Dificil'} Dificultad
 * @typedef {'Pendiente' | 'En Curso' | 'Terminada' | 'Cancelada'} Estado
 */

/**
 * Estados posibles de una tarea.
 * @type {Object<string, Estado>}
 */
export const ESTADOS = Object.freeze({
    PENDIENTE: 'Pendiente',
    EN_CURSO: 'En Curso',
    TERMINADA: 'Terminada',
    CANCELADA: 'Cancelada',
});

/**
 * Dificultades posibles de una tarea.
 * @type {Object<string, Dificultad>}
 */
export const DIFICULTADES = Object.freeze({
    FACIL: 'Facil',
    MEDIA: 'Media',
    DIFICIL: 'Dificil',
});

/**
 * Mapa de dificultades para ordenamiento (Lógica/PF).
 * Evita un switch o if/else anidado en la función de sort.
 */
export const DIFICULTADES_ORDEN = Object.freeze({
    [DIFICULTADES.FACIL]: 1,
    [DIFICULTADES.MEDIA]: 2,
    [DIFICULTADES.DIFICIL]: 3,
});

/**
 * Devuelve la fecha de hoy en formato YYYY-MM-DD.
 * @returns {string}
 */
export const getHoy = () => {
    return new Date().toISOString().split('T')[0];
};