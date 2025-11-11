import { v4 as uuidv4 } from 'uuid';
import { ESTADOS, DIFICULTADES, getHoy } from '../utils/constants.js';

/**
 * @typedef {'Facil' | 'Media' | 'Dificil'} Dificultad
 * @typedef {'Pendiente' | 'En Curso' | 'Terminada' | 'Cancelada'} Estado
 */

/**
 * Clase que representa una Tarea.
 * Aplica el paradigma de POO para encapsular los datos
 * y comportamientos relacionados con una tarea individual.
 */
export class Task {
    /**
     * @param {string} titulo El título de la tarea.
     * @param {string} descripcion La descripción de la tarea.
     * @param {Dificultad} dificultad La dificultad de la tarea.
     * @param {string | null} [fechaVencimiento] Fecha de vencimiento (YYYY-MM-DD).
     */
    constructor(titulo, descripcion, dificultad, fechaVencimiento) {
        /** @type {string} ID único de la tarea (Requisito) */
        this.id = uuidv4();

        /** @type {string} */
        this.titulo = titulo.trim();

        /** @type {string} */
        this.descripcion = descripcion.trim();

        /** @type {Estado} */
        this.estado = ESTADOS.PENDIENTE;

        /** @type {Dificultad} */
        this.dificultad = dificultad;

        /** @type {string} Fecha de creación (YYYY-MM-DD) */
        this.fechaCreacion = getHoy();

        /** @type {string} Fecha de última edición (YYYY-MM-DD) */
        this.fechaEdicion = getHoy();

        /** @type {string | null} Fecha de vencimiento (YYYY-MM-DD) */
        this.fechaVencimiento = (fechaVencimiento && fechaVencimiento.trim() !== "") ? fechaVencimiento : null;
    
        /** @type {boolean} Para borrado lógico (Requisito) */
        this.estaEliminada = false;
    }

    // --- Métodos de Comportamiento (POO) ---

    /**
     * Actualiza el estado de la tarea y la fecha de edición.
     * @param {Estado} nuevoEstado El nuevo estado a asignar.
     */
    actualizarEstado(nuevoEstado) {
        if (Object.values(ESTADOS).includes(nuevoEstado)) {
            this.estado = nuevoEstado;
            this.fechaEdicion = getHoy();
            console.log(`Tarea "${this.titulo}" actualizada a estado: ${this.estado}`);
        } else {
            console.error(`Error: Estado "${nuevoEstado}" no es válida.`);
        }
    }

    /**
     * Actualiza la dificultad y la fecha de edición.
     * @param {Dificultad} nuevaDificultad La nueva dificultad.
     */
    actualizarDificultad(nuevaDificultad) {
        if (Object.values(DIFICULTADES).includes(nuevaDificultad)) {
            this.dificultad = nuevaDificultad;
            this.fechaEdicion = getHoy();
        } else {
            console.error(`Error: Dificultad "${nuevaDificultad}" no es válida.`);
        }
    }

    /**
     * Marca la tarea para borrado lógico (Requisito Soft Delete).
     */
    marcarEliminada() {
        this.estaEliminada = true;
        this.fechaEdicion = getHoy();
        console.log(`Tarea "${this.titulo}" marcada como eliminada.`);
    }

    /**
     * Restaura una tarea marcada con borrado lógico.
     */
    restaurar() {
        this.estaEliminada = false;
        this.fechaEdicion = getHoy();
        console.log(`Tarea "${this.titulo}" restaurada.`);
    }

    // --- Métodos de Consulta (POO / Lógica) ---

    /**
     * Comprueba si la tarea está vencida.
     * Esto es un comportamiento de la propia tarea (POO)
     * y también un predicado (Lógico).
     * @returns {boolean}
     */
    estaVencida() {
        if (this.estado === ESTADOS.TERMINADA || !this.fechaVencimiento) {
            return false;
        }
        return this.fechaVencimiento < getHoy();
    }
}

// /**
//  * @typedef {'Facil' | 'Media' | 'Dificil'} Dificultad
//  * @typedef {'Pendiente' | 'En Curso' | 'Terminada' | 'Cancelada'} Estado
//  */
// Esto le enseña a JSDoc dos "tipos" personalizados, equivalentes a tus `type Dificultad = ...` de TypeScript. Ahora, cuando usamos `@param {Dificultad} dif`, el editor sabe que `dif` solo puede ser 'Facil', 'Media' o 'Dificil'.

// **En resumen:** No está "comentado"; está **documentado** con JSDoc para cumplir con los requisitos de Programación Estructurada y hacer nuestro código JS más robusto y fácil de mantener.

// #### 2. ¿Qué hice en este archivo y por qué? (El Paradigma POO)

// Este archivo es tu **principal implementación de Programación Orientada a Objetos (POO)**.

// En tu proyecto original de TypeScript (funcional), tu archivo `modelo_tareaPURE.ts` solo definía un `type Task`. Era una estructura de datos *pasiva*. Otras funciones *externas* (como `updateTask`, `deleteTask`) actuaban *sobre* ella.

// Aquí, `Task` es una **Clase**. Una clase combina **datos (propiedades)** y **comportamiento (métodos)** en una sola entidad.

// **A. `import`s:**
// * `uuid`: Lo importamos para cumplir el nuevo requisito: "Cada Tarea debe tener un ID único... basado en UUID".
// * `ESTADOS, DIFICULTADES, getHoy`: Los importamos de un archivo de utilidades (`constants.js`) para no tener "strings mágicos" regados por el código (un principio de Programación Estructurada).

// **B. `constructor(..)`:**
// Este es el "molde" para crear un objeto `Task`.
// * **`this.id = uuidv4();`**: (Requisito Nuevo) Aquí generamos el ID único para cada nueva tarea.
// * **`this.estaEliminada = false;`**: (Requisito Nuevo) Esta es la clave para el "Soft Delete" (eliminación lógica). En lugar de borrar la tarea, simplemente cambiaremos esta bandera.
// * Las demás propiedades (`titulo`, `estado`, `fechaCreacion`, etc.) se inicializan aquí.

// **C. Métodos de Comportamiento (POO en acción):**
// Aquí está la diferencia fundamental con tu código PF.
// * `actualizarEstado(nuevoEstado)`
// * `actualizarDificultad(nuevaDificultad)`
// * `marcarEliminada()`
// * `restaurar()`

// En lugar de tener una función *externa* (como `updateTask` en tu `logica_tareaPURE.ts`) que recibe una tarea y devuelve una *copia* nueva, aquí le decimos al objeto: **"actualízate a ti mismo"**.

// Cuando llamas a `miTarea.actualizarEstado('Terminada')`, el objeto **muta su propio estado** (`this.estado = nuevoEstado`). Esto es un pilar de la POO llamado **Encapsulación**: la tarea es responsable de gestionar sus propios datos internos.

// **D. Métodos de Consulta (POO + Lógica):**
// * `estaVencida()`

// Este método es una joya porque combina paradigmas:
// 1.  **Es POO:** Es un *comportamiento* de la tarea. La tarea *sabe* cómo determinar si está vencida. La lógica está encapsulada dentro de la clase.
// 2.  **Es Programación Lógica:** Es un **predicado**. Es una función que hace una pregunta sobre un conjunto de hechos (el estado de la tarea, su fecha de vencimiento, la fecha de hoy) y devuelve `true` o `false`. Cumple con el requisito de "inferencias o consultas".

// ---

// ### Justificación para tu Exposición

// Si te preguntan por este archivo, puedes decir:

// > "Decidí modelar la `Tarea` usando **Programación Orientada a Objetos** porque una tarea no es solo un conjunto de datos, también tiene **comportamientos**.
// >
// > En mi versión anterior (Funcional), tenía funciones puras externas para modificar la tarea. Aquí, apliqué **Encapsulación**: la propia clase `Task` contiene los métodos para cambiar su estado (como `actualizarEstado`) o para marcarse como eliminada (para el *soft delete*).
// >
// > También incluí métodos de consulta como `estaVencida()`, que es un **predicado** (Programación Lógica) que vive dentro del objeto.
// >
// > Finalmente, todo el archivo está documentado con **JSDoc**, cumpliendo un requisito de la Programación Estructurada para mejorar la claridad y obtener chequeo de tipos en JavaScript."

// ---

// ¿Tiene sentido? Cuando estés listo, pasamos al siguiente archivo, que lógicamente sería `taskLogic.js`, para que veas el contraste perfecto entre POO y PF.