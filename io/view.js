import { Task } from '../models/Task.js';

/**
 * Módulo de Vista (Paradigma Estructurado - Separación de I/O).
 * Contiene *todas* las funciones que escriben en la consola.
 * Es una capa impura por definición.
 */

// --- Funciones de Feedback ---

/** @param {string} message */
export const logSuccess = (message) => {
    console.log(`✅ ${message}`);
};

/** @param {string} message */
export const logError = (message) => {
    console.log(`❌ ${message}`);
};

/** @param {string} message */
export const logInfo = (message) => {
    console.log(`ℹ️ ${message}`);
};

// --- Funciones de Visualización ---

export const displayMenu = () => {
    console.clear();
    console.log("======================================");
    console.log("   Gestor de Tareas (Multi-Paradigma) ");
    console.log("======================================");
    console.log("1. Crear Tarea");
    console.log("2. Listar Tareas (y ver detalles)");
    console.log("3. Actualizar Tarea");
    console.log("4. Eliminar Tarea (Papelera)");
    console.log("5. Buscar u Ordenar Tareas");
    console.log("6. Ver Reportes y Estadísticas (⭐)");
    console.log("0. Salir");
    console.log("--------------------------------------");
};

/**
 * Muestra una lista resumida de tareas.
 * @param {Readonly<Task[]>} tasks
 */
export const displayTaskList = (tasks) => {
    if (tasks.length === 0) {
        console.log("No hay tareas para mostrar.");
        return;
    }

    tasks.forEach((task) => {
        // Aquí la vista LLAMA a un método de POO
        const vencimiento = task.estaVencida() ? `(VENCIDA ${task.fechaVencimiento})` : '';
        const estado = `[${task.estado}]`.padEnd(12);
        const dif = `(${task.dificultad})`.padEnd(10);
        console.log(`  🔹 ${estado} ${dif} ${task.titulo} ${vencimiento}`);
        console.log(`     (ID: ${task.id})`);
    });
};

/**
 * Muestra todos los detalles de una única tarea.
 * @param {Task} task
 */
export const displayTaskDetails = (task) => {
    console.log("\n--- Detalles de la Tarea ---");
    console.log(`  ID:           ${task.id}`);
    console.log(`  Título:       ${task.titulo}`);
    console.log(`  Descripción:  ${task.descripcion || '(Sin descripción)'}`);
    console.log(`  Estado:       ${task.estado}`);
    console.log(`  Dificultad:   ${task.dificultad}`);
    console.log(`  Creación:     ${task.fechaCreacion}`);
    console.log(`  Últ. Edición: ${task.fechaEdicion}`);
    console.log(`  Vencimiento:  ${task.fechaVencimiento || '(Sin fecha)'}`);
    // La vista pregunta al objeto (POO) por su estado inferido (Lógica)
    console.log(`  ¿Vencida?:    ${task.estaVencida() ? 'Sí' : 'No'}`);
    console.log(`  ¿Eliminada?:  ${task.estaEliminada ? 'Sí' : 'No'}`);
    console.log("------------------------------");
};

/**
 * Muestra el reporte de estadísticas (Requisito ⭐).
 * @param {object} stats - El objeto de estadísticas generado por taskQueries.
 */
export const displayStatistics = (stats) => {
    console.log(`Total de tareas activas: ${stats.total}\n`);

    console.log("Tareas por Estado:");
    if (stats.total > 0) {
        Object.entries(stats.porEstado).forEach(([estado, data]) => {
            console.log(`  - ${estado.padEnd(10)}: ${data.count} (${data.percentage}%)`);
        });
    } else {
        console.log("  (N/A)");
    }
    
    console.log("\nTareas por Dificultad:");
    if (stats.total > 0) {
        Object.entries(stats.porDificultad).forEach(([dif, data]) => {
            console.log(`  - ${dif.padEnd(10)}: ${data.count} (${data.percentage}%)`);
        });
    } else {
        console.log("  (N/A)");
    }
    console.log("------------------------------");
};