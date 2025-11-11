import { ESTADOS } from '../utils/constants.js';
import { getHoy } from '../utils/constants.js';

// --- Funciones Puras de Consulta y Filtrado (Estilo PF / Lógico) ---
// Actúan como "predicados": ¿Qué tareas cumplen esta condición?

/**
 * (Lógico) Obtiene las tareas que NO están eliminadas lógicamente.
 * @param {Readonly<Task[]>} tasks - La lista completa de tareas.
 * @returns {Readonly<Task[]>} Tareas activas.
 */
export const getActiveTasks = (tasks) => tasks.filter(task => !task.estaEliminada);

/**
 * (Lógico) Obtiene las tareas que SÍ están eliminadas lógicamente.
 * @param {Readonly<Task[]>} tasks - La lista completa de tareas.
 * @returns {Readonly<Task[]>} Tareas en la "papelera".
 */
export const getDeletedTasks = (tasks) => tasks.filter(task => task.estaEliminada);

/**
 * (Lógico) Obtiene tareas que coincidan parcialmente con un título.
 * @param {Readonly<Task[]>} tasks - Tareas a filtrar.
 * @param {string} title - Texto de búsqueda.
 * @returns {Readonly<Task[]>}
 */
export const filterByTitle = (tasks, title) => {
    const lowerTitle = title.toLowerCase().trim();
    if (!lowerTitle) return [];
    return tasks.filter(task => task.titulo.toLowerCase().includes(lowerTitle));
};

/**
 * (Lógico) Obtiene tareas por un estado específico.
 * @param {Readonly<Task[]>} tasks - Tareas a filtrar.
 * @param {Estado} status - Estado a buscar.
 * @returns {Readonly<Task[]>}
 */
export const filterByStatus = (tasks, status) => {
    return tasks.filter(task => task.estado === status);
};

// --- Requisitos de Estadísticas e Inferencias (⭐) ---

/**
 * (Lógico/Inferencia) Obtiene el listado de todas las tareas vencidas.
 * @param {Readonly<Task[]>} tasks - Tareas a evaluar.
 * @returns {Readonly<Task[]>}
 */
export const getOverdueTasks = (tasks) => {
    const hoy = getHoy();
    return tasks.filter(task => 
        task.estado !== ESTADOS.TERMINADA &&
        task.fechaVencimiento &&
        task.fechaVencimiento < hoy
    );
};

/**
 * (Lógico/Inferencia) Obtiene el listado de tareas de prioridad 'Dificil'.
 * @param {Readonly<Task[]>} tasks - Tareas a evaluar.
 * @returns {Readonly<Task[]>}
 */
export const getDifficultTasks = (tasks) => {
    return tasks.filter(task => task.dificultad === 'Dificil');
};

/**
 * (Lógico/Estadística) Genera un reporte de estadísticas sobre las tareas.
 * @param {Readonly<Task[]>} tasks - Tareas (activas) a analizar.
 * @returns {object} Un objeto con las estadísticas.
 */
export const getStatistics = (tasks) => {
    const total = tasks.length;
    if (total === 0) {
        return {
            total: 0,
            porEstado: { [ESTADOS.PENDIENTE]: 0, [ESTADOS.EN_CURSO]: 0, [ESTADOS.TERMINADA]: 0, [ESTADOS.CANCELADA]: 0 },
            porDificultad: { 'Facil': 0, 'Media': 0, 'Dificil': 0 }
        };
    }

    // Usamos .reduce() (HOF) para calcular estadísticas en una pasada
    const stats = tasks.reduce((acc, task) => {
        // Conteo por estado
        acc.porEstado[task.estado] = (acc.porEstado[task.estado] || 0) + 1;
        // Conteo por dificultad
        acc.porDificultad[task.dificultad] = (acc.porDificultad[task.dificultad] || 0) + 1;
        return acc;
    }, {
        porEstado: { [ESTADOS.PENDIENTE]: 0, [ESTADOS.EN_CURSO]: 0, [ESTADOS.TERMINADA]: 0, [ESTADOS.CANCELADA]: 0 },
        porDificultad: { 'Facil': 0, 'Media': 0, 'Dificil': 0 }
    });

    // Convertir cuentas a porcentajes
    const toPercentage = (count) => (count / total) * 100;

    const porEstadoPerc = Object.fromEntries(
        Object.entries(stats.porEstado).map(([key, count]) => [key, { count, percentage: toPercentage(count).toFixed(1) }])
    );
    
    const porDificultadPerc = Object.fromEntries(
        Object.entries(stats.porDificultad).map(([key, count]) => [key, { count, percentage: toPercentage(count).toFixed(1) }])
    );

    return {
        total,
        porEstado: porEstadoPerc,
        porDificultad: porDificultadPerc
    };
};