import promptSync from 'prompt-sync';
import { ESTADOS, DIFICULTADES } from '../utils/constants.js';

/**
 * Módulo de Prompt (Paradigma Estructurado - Separación de I/O).
 * Contiene *todas* las funciones que leen desde la consola.
 * Es una capa impura por definición.
 * También aplica PE al validar todas las entradas.
 */

const prompter = promptSync({ sigint: true });

/**
 * Función genérica para pedir entrada al usuario.
 * @param {string} message - El mensaje a mostrar.
 * @param {string} [defaultValue] - Un valor por defecto.
 * @returns {string}
 */
export const prompt = (message, defaultValue = "") => {
    if (defaultValue) {
        return prompter(`${message} [${defaultValue}]: `) || defaultValue;
    }
    return prompter(`${message}: `);
};

/**
 * Pide confirmación (s/n).
 * @param {string} message
 * @returns {boolean}
 */
export const promptForConfirmation = (message) => {
    const input = prompter(`${message} `).toLowerCase();
    return input === 's' || input === 'si';
};

/**
 * Pide un ID de tarea y valida que exista en la lista.
 * @param {string} message - Mensaje a mostrar.
 * @param {string[]} validIds - Array de IDs válidos.
 * @returns {string}
 */
export const promptForTaskID = (message, validIds) => {
    let id;
    while (true) {
        id = prompt(message);
        if (id === '0') return '0'; // Permitir salida
        if (validIds.includes(id)) {
            return id;
        }
        console.log("❌ ID no válido. Por favor, copie y pegue un ID de la lista.");
    }
};

/**
 * Pide los datos para una nueva tarea, con validaciones (PE).
 * @returns {object}
 */
export const promptForNewTask = () => {
    let titulo;
    while (!titulo) {
        titulo = prompt("Título (obligatorio):");
        if (!titulo) console.log("❌ El título es obligatorio.");
    }

    const descripcion = prompt("Descripción (opcional):");
    const dificultad = promptForDificultad();
    const fechaVencimiento = prompt("Fecha Vencimiento (YYYY-MM-DD, opcional):");
    
    // Validación simple de fecha
    if (fechaVencimiento && !/^\d{4}-\d{2}-\d{2}$/.test(fechaVencimiento)) {
        throw new Error("Formato de fecha inválido. Debe ser YYYY-MM-DD.");
    }

    return { titulo, descripcion, dificultad, fechaVencimiento };
};

/**
 * Pide al usuario que seleccione un Estado.
 * @param {Estado} [defaultValue] - Valor por defecto.
 * @returns {Estado}
 */
export const promptForEstado = (defaultValue = ESTADOS.PENDIENTE) => {
    const options = Object.values(ESTADOS).join(', ');
    let estado;
    while (true) {
        const input = prompt(`Nuevo estado (${options})`, defaultValue);
        // Capitalización simple para coincidir
        estado = input.charAt(0).toUpperCase() + input.slice(1);
        if (Object.values(ESTADOS).includes(estado)) {
            return estado;
        }
        console.log(`❌ Estado no válido. Debe ser uno de: ${options}`);
    }
};

/**
 * Pide al usuario que seleccione una Dificultad.
 * @param {Dificultad} [defaultValue] - Valor por defecto.
 * @returns {Dificultad}
 */
export const promptForDificultad = (defaultValue = DIFICULTADES.FACIL) => {
    const options = Object.values(DIFICULTADES).join(', ');
    let dificultad;
    while (true) {
        const input = prompt(`Dificultad (${options})`, defaultValue);
        dificultad = input.charAt(0).toUpperCase() + input.slice(1);
        if (Object.values(DIFICULTADES).includes(dificultad)) {
            return dificultad;
        }
        console.log(`❌ Dificultad no válida. Debe ser una de: ${options}`);
    }
};

/**
 * Pide al usuario un criterio de ordenamiento.
 * @returns {'titulo' | 'fechaVencimiento' | 'fechaCreacion' | 'dificultad'}
 */
export const promptForSortCriteria = () => {
    const criteriaMap = {
        'T': 'titulo',
        'V': 'fechaVencimiento',
        'C': 'fechaCreacion',
        'D': 'dificultad'
    };
    while (true) {
        const input = prompt("Ordenar por [T]ítulo, [V]encimiento, [C]reación, [D]ificultad", "T").toUpperCase();
        if (criteriaMap[input]) {
            return criteriaMap[input];
        }
        console.log("❌ Opción no válida.");
    }
};