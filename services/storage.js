import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// --- Módulo de Persistencia (Efectos Secundarios Puros) ---
// Su única responsabilidad es leer y escribir en el disco.
// Es "impuro" por definición.

// Configuración para obtener __dirname en ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// (Requisito) Path al archivo de persistencia
const DATA_FILE = path.join(__dirname, '../', 'tareas.json');

/**
 * Lee la base de datos de tareas desde tareas.json.
 * Maneja el caso donde el archivo no existe.
 * @returns {Array<object>} Un array de objetos de tarea planos.
 */
export const readTasks = () => {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            // Si no existe, lo creamos vacío
            fs.writeFileSync(DATA_FILE, JSON.stringify([]), 'utf-8');
            return [];
        }
        const data = fs.readFileSync(DATA_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        console.error("Error fatal: No se pudieron leer las tareas.", error);
        return []; // Devuelve vacío en caso de error de parseo
    }
};

/**
 * Escribe el array completo de tareas en tareas.json.
 * @param {Array<object>} tasks - El array de tareas a persistir.
 */
export const writeTasks = (tasks) => {
    try {
        const data = JSON.stringify(tasks, null, 2); // pretty-print
        fs.writeFileSync(DATA_FILE, data, 'utf-8');
    } catch (error) {
        console.error("Error fatal: No se pudieron guardar las tareas.", error);
    }
};