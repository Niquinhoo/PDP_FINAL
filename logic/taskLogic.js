import { Task } from '../models/Task.js';
import { DIFICULTADES_ORDEN } from '../utils/constants.js';

// --- Funciones Puras de Transformación (Estilo PF) ---
// Toman un estado (array) y devuelven un nuevo estado (nuevo array).

/**
 * Agrega una nueva tarea a la lista de forma inmutable.
 * @param {Readonly<Task[]>} tasks - El array original de tareas.
 * @param {Task} newTask - La nueva tarea a agregar.
 * @returns {Readonly<Task[]>} Un nuevo array con la tarea agregada.
 */
export const addTask = (tasks, newTask) => {
    // Usamos spread operator en lugar de .push() para inmutabilidad
    return [...tasks, newTask];
};

/**
 * Elimina una tarea de forma física (hard delete) e inmutable.
 * @param {Readonly<Task[]>} tasks - El array original.
 * @param {string} id - El ID de la tarea a eliminar.
 * @returns {Readonly<Task[]>} Un nuevo array sin la tarea eliminada.
 */
export const deleteTaskHard = (tasks, id) => {
    // Usamos .filter() (HOF) en lugar de un bucle para inmutabilidad.
    return tasks.filter(task => task.id !== id);
};

/**
 * Marca una tarea como eliminada (soft delete) de forma inmutable.
 * @param {Readonly<Task[]>} tasks - El array original.
 * @param {string} id - El ID de la tarea a marcar.
 * @returns {Readonly<Task[]>} Un nuevo array con la tarea actualizada.
 */
export const deleteTaskSoft = (tasks, id) => {
    // Usamos .map() (HOF) para crear un nuevo array con la copia actualizada.
    return tasks.map(task => {
        if (task.id === id) {
            // Creamos una *nueva* instancia clonada con la propiedad cambiada
            const updatedTask = Object.assign(new Task(), task); // Clonamos
            updatedTask.estaEliminada = true; // Mutamos la *copia*
            updatedTask.fechaEdicion = new Date().toISOString().split('T')[0];
            return updatedTask; // Devolvemos la copia
        }
        return task; // Devolvemos la original sin cambios
    });
};

/**
 * Actualiza una tarea (estado o dificultad) de forma inmutable.
 * @param {Readonly<Task[]>} tasks - El array original.
 * @param {string} id - El ID de la tarea a actualizar.
 * @param {object} updates - Objeto con las propiedades a actualizar (ej: {estado: 'Terminada'})
 * @returns {Readonly<Task[]>} Un nuevo array con la tarea actualizada.
 */
export const updateTask = (tasks, id, updates) => {
    return tasks.map(task => {
        if (task.id === id) {
            // Clonamos la tarea existente y sobreescribimos las propiedades
            const updatedTask = Object.assign(new Task(), task);
            Object.assign(updatedTask, updates); // Aplicamos los cambios
            updatedTask.fechaEdicion = new Date().toISOString().split('T')[0];
            return updatedTask;
        }
        return task;
    });
};


// --- Funciones Puras de Ordenamiento (Requisito) ---

/**
 * Objeto que define las funciones de comparación para el sort.
 * Esto evita un switch/if-else (Buena práctica POO/PF).
 */
const Sorters = {
    titulo: (a, b) => a.titulo.localeCompare(b.titulo),
    
    fechaVencimiento: (a, b) => {
        if (!a.fechaVencimiento && !b.fechaVencimiento) return 0;
        if (!a.fechaVencimiento) return 1; // Tareas sin fecha van al final
        if (!b.fechaVencimiento) return -1; // Tareas sin fecha van al final
        return a.fechaVencimiento.localeCompare(b.fechaVencimiento);
    },

    fechaCreacion: (a, b) => a.fechaCreacion.localeCompare(b.fechaCreacion),
    
    dificultad: (a, b) => DIFICULTADES_ORDEN[a.dificultad] - DIFICULTADES_ORDEN[b.dificultad],
};

/**
 * Ordena la lista de tareas según un criterio, de forma inmutable.
 * @param {Readonly<Task[]>} tasks - El array original.
 * @param {'titulo' | 'fechaVencimiento' | 'fechaCreacion' | 'dificultad'} criteria
 * @returns {Readonly<Task[]>} Un nuevo array ordenado.
 */
export const sortTasks = (tasks, criteria) => {
    const compareFn = Sorters[criteria];
    if (!compareFn) {
        return [...tasks]; // Devuelve copia si el criterio no existe
    }
    // Creamos una copia con [...tasks] antes de ordenar
    return [...tasks].sort(compareFn);
};