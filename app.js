import * as View from './io/view.js';
import * as Prompt from './io/prompt.js';
import * as Service from './services/taskService.js';
import { ESTADOS } from './utils/constants.js';

/**
 * Aplicación Principal (Paradigma Estructurado).
 * Orquesta el flujo de la aplicación, maneja el bucle principal
 * y delega la lógica de negocio a los servicios (impuros)
 * y la lógica de presentación a la vista (impura).
 */

// --- Controladores (Handlers) ---
// Funciones estructuradas que manejan las opciones del menú.

/**
 * Maneja la lógica para crear una nueva tarea.
 */
const handleCreateTask = () => {
    View.logInfo("\n--- Crear Nueva Tarea ---");
    try {
        const taskData = Prompt.promptForNewTask();
        const newTask = Service.createTask(taskData);
        View.logSuccess(`Tarea "${newTask.titulo}" (ID: ${newTask.id}) creada con éxito.`);
    } catch (error) {
        View.logError(error.message);
    }
};

/**
 * Maneja la visualización de la lista de tareas.
 */
const handleListTasks = () => {
    View.logInfo("\n--- Lista de Tareas Activas ---");
    const tasks = Service.getAllActiveTasks();
    View.displayTaskList(tasks);
    if (tasks.length > 0) {
        handleViewTaskDetails(tasks);
    }
};

/**
 * Maneja la visualización de detalles de una tarea específica.
 * @param {Readonly<Task[]>} tasks - Lista de tareas activas.
 */
const handleViewTaskDetails = (tasks) => {
    try {
        const id = Prompt.promptForTaskID("Ver detalles (ID) (0 para salir):", tasks.map(t => t.id));
        if (id === '0') return;

        const task = Service.getTaskById(id);
        if (task) {
            View.displayTaskDetails(task);
        } else {
            View.logError("No se encontró la tarea con ese ID.");
        }
    } catch (error) {
        View.logError(error.message);
    }
};

/**
 * Maneja la lógica para actualizar el estado de una tarea.
 */
const handleUpdateTask = () => {
    View.logInfo("\n--- Actualizar Tarea ---");
    const tasks = Service.getAllActiveTasks();
    if (tasks.length === 0) {
        View.logError("No hay tareas activas para actualizar.");
        return;
    }
    View.displayTaskList(tasks);

    try {
        const id = Prompt.promptForTaskID("ID de la tarea a actualizar:", tasks.map(t => t.id));
        const task = Service.getTaskById(id);
        if (!task) {
            View.logError("ID no válido.");
            return;
        }

        View.logInfo(`Actualizando "${task.titulo}"...`);
        const nuevoEstado = Prompt.promptForEstado(task.estado);
        const nuevaDificultad = Prompt.promptForDificultad(task.dificultad);

        Service.editTask(id, {
            estado: nuevoEstado,
            dificultad: nuevaDificultad
        });

        View.logSuccess("Tarea actualizada con éxito.");
        View.displayTaskDetails(Service.getTaskById(id)); // Muestra la tarea actualizada
    } catch (error) {
        View.logError(error.message);
    }
};

/**
 * Maneja la lógica para eliminar (lógicamente) una tarea.
 */
const handleDeleteTask = () => {
    View.logInfo("\n--- Eliminar Tarea ---");
    const tasks = Service.getAllActiveTasks();
    if (tasks.length === 0) {
        View.logError("No hay tareas activas para eliminar.");
        return;
    }
    View.displayTaskList(tasks);

    try {
        const id = Prompt.promptForTaskID("ID de la tarea a eliminar:", tasks.map(t => t.id));
        const task = Service.getTaskById(id);
        if (!task) {
            View.logError("ID no válido.");
            return;
        }

        if (Prompt.promptForConfirmation(`¿Seguro que quieres eliminar "${task.titulo}"? (s/n)`)) {
            Service.removeTask(id);
            View.logSuccess(`Tarea "${task.titulo}" eliminada (enviada a papelera).`);
        } else {
            View.logInfo("Eliminación cancelada.");
        }
    } catch (error) {
        View.logError(error.message);
    }
};

/**
 * Maneja la lógica para buscar y ordenar tareas.
 */
const handleFindAndSort = () => {
    View.logInfo("\n--- Buscar y Ordenar Tareas ---");
    const opcion = Prompt.prompt("Buscar por [T]ítulo, [E]stado, u [O]rdenar:", "T").toUpperCase();

    switch (opcion) {
        case 'T': {
            const query = Prompt.prompt("Buscar título:");
            const results = Service.findTasksByTitle(query);
            View.logInfo(`Resultados para "${query}":`);
            View.displayTaskList(results);
            break;
        }
        case 'E': {
            const estado = Prompt.promptForEstado(ESTADOS.PENDIENTE);
            const results = Service.findTasksByStatus(estado);
            View.logInfo(`Resultados para estado "${estado}":`);
            View.displayTaskList(results);
            break;
        }
        case 'O': {
            const criteria = Prompt.promptForSortCriteria();
            const results = Service.getSortedTasks(criteria);
            View.logInfo(`Tareas ordenadas por "${criteria}":`);
            View.displayTaskList(results);
            break;
        }
        default:
            View.logError("Opción no válida.");
    }
};

/**
 * Maneja la lógica para mostrar reportes y estadísticas.
 */
const handleReports = () => {
    View.logInfo("\n--- Reportes y Estadísticas ---");
    const opcion = Prompt.prompt("Ver [E]stadísticas, [V]encidas, o [D]ifíciles:", "E").toUpperCase();

    switch (opcion) {
        case 'E':
            View.logInfo("--- Estadísticas (Tareas Activas) ---");
            const stats = Service.getReportStatistics();
            View.displayStatistics(stats);
            break;
        case 'V':
            View.logInfo("--- Tareas Vencidas (No terminadas) ---");
            const overdue = Service.getReportOverdue();
            View.displayTaskList(overdue);
            break;
        case 'D':
            View.logInfo("--- Tareas Difíciles ---");
            const difficult = Service.getReportDifficult();
            View.displayTaskList(difficult);
            break;
        default:
            View.logError("Opción no válida.");
    }
};

// --- Bucle Principal (PE) ---

/**
 * Función principal que inicializa y corre la aplicación.
 */
const main = () => {
    try {
        Service.loadTasks(); // Efecto secundario: Cargar estado
        View.logInfo("Bienvenido al Gestor de Tareas Híbrido");

        let running = true;
        while (running) {
            View.displayMenu();
            const opcion = Prompt.prompt("Seleccione una opción:", "1");

            // Mapeo de opciones a manejadores (PE)
            // (Evita un switch gigante, más limpio)
            const actions = {
                '1': handleCreateTask,
                '2': handleListTasks,
                '3': handleUpdateTask,
                '4': handleDeleteTask,
                '5': handleFindAndSort,
                '6': handleReports,
                '0': () => { running = false; },
            };

            const action = actions[opcion] || (() => View.logError("Opción no válida. Intente de nuevo."));
            action();

            // Pausa para que el usuario pueda leer la salida antes de limpiar
            if (running) {
                Prompt.prompt("\nPresione Enter para continuar...");
            }
        }

        View.logInfo("¡Gracias por usar el gestor! Adiós.");
    } catch (error) {
        View.logError("Ha ocurrido un error fatal en la aplicación.");
        console.error(error);
    }
};

main();