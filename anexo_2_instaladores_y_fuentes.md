# ANEXO II: Instaladores, programas fuentes y programas ejecutables empaquetados

Este documento detalla los componentes de software necesarios, la estructura del código fuente desarrollado y la forma en que se empaqueta la aplicación web **Librería El Amigo** para su ejecución.

---

## 1. Instaladores y Software Requerido

Dado que el sistema es una aplicación web moderna (Cliente-Servidor), no requiere que el usuario final instale un programa tradicional `.exe`. Sin embargo, para **desarrollar, compilar y montar el servidor localmente**, se requieren los siguientes instaladores:

*   **Node.js (Versión LTS):** Es el motor de ejecución principal. Permite correr el servidor (Backend) y compilar la interfaz (Frontend).
    *   *Enlace oficial:* https://nodejs.org/
*   **Visual Studio Code (VS Code):** Es el Entorno de Desarrollo Integrado (IDE) recomendado para leer, modificar y gestionar el código fuente.
    *   *Enlace oficial:* https://code.visualstudio.com/
*   **Navegador Web Moderno:** Google Chrome, Mozilla Firefox, Microsoft Edge o Safari para visualizar la interfaz del usuario.

---

## 2. Programas Fuentes (Código Fuente)

El código fuente del sistema está estructurado bajo el patrón de arquitectura Cliente-Servidor. El proyecto se divide en dos carpetas principales, las cuales contienen todos los programas fuentes:

### A. Frontend (Interfaz de Usuario)
Ubicado en la carpeta principal `libreria-el-amigo/`. Desarrollado con **React, TypeScript y Vite**.
*   **`src/`**: Contiene todo el código fuente de las vistas y la lógica del cliente.
    *   `components/`: Piezas reutilizables de la interfaz (botones, tarjetas de libros, menús).
    *   `pages/`: Pantallas completas del sistema (Catálogo, Panel Admin, Ventas, Inventario).
    *   `api.ts`: Archivo encargado de la comunicación por red con el Backend.
*   **`public/`**: Contiene los recursos estáticos públicos, principalmente la carpeta `/libros/` donde se almacenan las imágenes de las portadas (.jpg, .png).
*   **`package.json`**: Archivo que lista todas las dependencias y librerías externas que usa el Frontend.

### B. Backend (Servidor y API)
Ubicado dentro de la carpeta `backend/`. Desarrollado con **Node.js, Express y Prisma ORM**.
*   **`src/`**: Código fuente del servidor.
    *   `routes/`: Define las rutas de la API (ej. `/api/inventario`, `/api/ventas`) que responden a las peticiones del Frontend.
    *   `index.ts`: Archivo principal que levanta el servidor en el puerto 4000.
*   **`prisma/`**: Contiene `schema.prisma`, que es el mapa conceptual de la base de datos, y `seed.ts` que se encarga de llenar la base de datos con información inicial.
*   **`.env`**: Archivo crítico que contiene las credenciales de conexión (Variables de Entorno) hacia la base de datos en Supabase.

---

## 3. Programas Ejecutables y Empaquetados

Debido a la naturaleza web del proyecto, los "ejecutables" se manejan como paquetes de distribución web en lugar de archivos `.exe` o `.msi`.

### Empaquetado del Frontend (Carpeta `dist/`)
La interfaz de usuario no se ejecuta directamente desde el código fuente en producción. Para generar la versión final optimizada, se utiliza la herramienta **Vite**.
*   **Proceso de empaquetado:** Al ejecutar el comando `npm run build`, Vite toma todo el código de React (archivos `.tsx` y `.ts`), lo traduce a JavaScript puro, lo minifica y lo comprime.
*   **Resultado:** Genera automáticamente una carpeta llamada `dist/` (Distribution). Todo el contenido de esta carpeta (archivos HTML, JS, CSS e imágenes de `public/`) es el "ejecutable" web final que está listo para ser subido a cualquier servidor de hosting (Netlify, Vercel, Apache, etc.).

### Ejecución del Backend
El Backend de Node.js no se compila en una sola carpeta `dist` de la misma forma que el Frontend en este entorno de desarrollo. 
*   **Ejecución:** Se ejecuta a través de un proceso vivo en la terminal mediante `npm run dev` (utilizando `ts-node-dev`), que interpreta el código TypeScript en tiempo real y mantiene el servidor a la escucha en el puerto 4000.
*   **Base de Datos:** No requiere un ejecutable local, ya que la información se empaqueta, almacena y procesa directamente en los servidores en la nube de **Supabase** (PostgreSQL).
