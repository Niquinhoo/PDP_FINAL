import *as Storage from './storage.js';         // Impuro: Capa de persistencia (disco)
import * as Logic from '../logic/taskLogic.js';   // Puro: Lógica de transformación (PF)
import * as Queries from '../logic/taskQueries.js'; // Puro: Lógica de consulta (PF/PL)
import { Task } from '../models/Task.js';         // Modelo: (POO)
import { getHoy } from '../utils/constants.js';   // Utilidad (PE)

/**
 * @typedef {import('../models/Task.js').Task} Task
 * @typedef {import('../models/Task.js').Dificultad} Dificultad
 * @typedef {import('../models/Task.js').Estado} Estado
 */

// --- Estado en Memoria (Impuro por naturaleza) ---
/**
 * Estado de la aplicación en memoria.
 * Esta es la ÚNICA fuente de verdad mutable mientras corre la app.
 * Se inicializa vacío y se carga con loadTasks().
 * @type {Task[]}
 */
let tasks = [];

// --- Funciones de Persistencia (Impura) ---

/**
 * (Impuro) Persiste el estado actual de `tasks` en el disco.
 * Es una función helper interna.
 */
const saveTasks = () => {
    Storage.writeTasks(tasks);
};

/**
 * (Impuro) Carga las tareas desde el disco y "re-hidrata" los objetos.
 * Esto es crucial: convierte los objetos planos de JSON
 * en instancias de la clase `Task` (POO).
 */
export const loadTasks = () => {
    const taskObjects = Storage.readTasks(); // 1. Lee objetos planos (POJOs)

    // 2. Re-hidratación (POO)
    tasks = taskObjects.map(taskObj => {
        // Creamos una instancia "base" de la clase Task
        // (los valores son temporales, se sobreescribirán)
        const taskInstance = new Task(
            taskObj.titulo, 
            taskObj.descripcion, 
            taskObj.dificultad
        );

        // Copiamos *todas* las propiedades guardadas (id, estado, fechas, etc.)
        // desde el objeto plano (taskObj) a la nueva instancia (taskInstance).
        // Esto restaura el estado guardado en la instancia de la clase.
        Object.assign(taskInstance, taskObj); 

        return taskInstance;
    });
};

// --- API del Servicio (CRUD) - Patrón Impuro/Puro/Impuro ---

/**
 * 1. Crea una instancia de Tarea (POO).
 * 2. Llama a la lógica pura de PF para agregarla inmutablemente.
 * 3. Actualiza el estado en memoria (Impuro).
 * 4. Persiste el nuevo estado en disco (Impuro).
 * @param {object} taskData - Datos de la nueva tarea desde el prompt.
 * @returns {Task} La tarea recién creada.
 */
export const createTask = (taskData) => {
    // 1. (POO)
    const newTask = new Task(
        taskData.titulo,
        taskData.descripcion,
        taskData.dificultad,
        taskData.fechaVencimiento
    );
    
    // 2. (PF - Lógica Pura)
    const newTasksState = Logic.addTask(tasks, newTask);

    // 3. (Impuro - Mutación de estado y persistencia)
    tasks = newTasksState;
    saveTasks();
    
    return newTask;
};

/**
 * 1. Llama a la lógica pura de PF para actualizar inmutablemente.
 * 2. Actualiza el estado en memoria (Impuro).
 * 3. Persiste el nuevo estado en disco (Impuro).
 * @param {string} id - ID de la tarea a editar.
 * @param {object} updates - Objeto con cambios (ej. {estado: 'Terminada'}).
 */
export const editTask = (id, updates) => {
    // 1. (PF - Lógica Pura)
    const newTasksState = Logic.updateTask(tasks, id, updates);
    
    // 2. (Impuro - Mutación y persistencia)
    tasks = newTasksState;
    saveTasks();
};

/**
 * 1. Llama a la lógica pura de PF para el borrado lógico (soft delete).
 * 2. Actualiza el estado en memoria (Impuro).
 * 3. Persiste el nuevo estado en disco (Impuro).
 * @param {string} id - ID de la tarea a eliminar.
 */
export const removeTask = (id) => {
    // 1. (PF - Lógica Pura)
    const newTasksState = Logic.deleteTaskSoft(tasks, id);
    
    // 2. (Impuro - Mutación y persistencia)
    tasks = newTasksState;
    saveTasks();
};


// --- API del Servicio (Consultas y Reportes) - Patrón Fachada ---
// Expone la lógica pura de Queries, aplicándola al estado actual.

/**
 * (Fachada) Obtiene todas las tareas ACTIVAS.
 * @returns {Readonly<Task[]>}
 */
export const getAllActiveTasks = () => {
    return Queries.getActiveTasks(tasks);
};

/**
 * (Fachada) Obtiene una tarea por ID (busca en todas, no solo activas).
 * @param {string} id 
 * @returns {Task | undefined}
 */
export const getTaskById = (id) => {
    return tasks.find(task => task.id === id);
};

/**
 * (Fachada) Busca tareas activas por título.
 * @param {string} title
 * @returns {Readonly<Task[]>}
 */
export const findTasksByTitle = (title) => {
    const activeTasks = Queries.getActiveTasks(tasks);
    return Queries.filterByTitle(activeTasks, title);
};

/**
 * (Fachada) Busca tareas activas por estado.
 * @param {Estado} status
 * @returns {Readonly<Task[]>}
 */
export const findTasksByStatus = (status) => {
    const activeTasks = Queries.getActiveTasks(tasks);
    return Queries.filterByStatus(activeTasks, status);
};

/**
 * (Fachada) Obtiene tareas activas ordenadas.
 * @param {'titulo' | 'fechaVencimiento' | 'fechaCreacion' | 'dificultad'} criteria
 * @returns {Readonly<Task[]>}
 */
export const getSortedTasks = (criteria) => {
    const activeTasks = Queries.getActiveTasks(tasks);
    return Logic.sortTasks(activeTasks, criteria);
};

// --- Reportes (Requisitos ⭐) ---

/**
 * (Fachada) Obtiene el reporte de estadísticas (sobre tareas activas).
 * @returns {object}
 */
export const getReportStatistics = () => {
    const activeTasks = Queries.getActiveTasks(tasks);
    return Queries.getStatistics(activeTasks);
};

/**
 * (Fachada) Obtiene el reporte de tareas vencidas (sobre tareas activas).
 * @returns {Readonly<Task[]>}
 */
export const getReportOverdue = () => {
    const activeTasks = Queries.getActiveTasks(tasks);
    return Queries.getOverdueTasks(activeTasks);
};

/**
 * (Fachada) Obtiene el reporte de tareas difíciles (sobre tareas activas).
 * @returns {Readonly<Task[]>}
 */
export const getReportDifficult = () => {
    const activeTasks = Queries.getActiveTasks(tasks);
    return Queries.getDifficultTasks(activeTasks);
};