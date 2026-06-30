# ANEXO I: Manual de Instalación

El presente manual detalla los pasos necesarios para instalar, configurar y ejecutar de manera local la aplicación web **Librería El Amigo**. 

Este sistema cuenta con una arquitectura dividida en dos partes: el **Backend** (Servidor y Base de Datos) y el **Frontend** (Interfaz de Usuario). Para que el sistema funcione correctamente, ambas partes deben estar en ejecución de manera simultánea.

---

## 1. Requisitos Previos

Antes de comenzar, asegúrate de tener instalado el siguiente software en tu computadora:

*   **Node.js**: Entorno de ejecución para JavaScript. Se recomienda la versión LTS. Descárgalo desde [nodejs.org](https://nodejs.org/).
*   **Git Bash, PowerShell o CMD**: Una terminal para ejecutar comandos.

> [!CAUTION]
> **Base de Datos en Supabase (¡MUY IMPORTANTE!)**
> El proyecto utiliza una base de datos PostgreSQL en la nube de Supabase. Debido a que está en la capa gratuita, **el servidor se pausa por inactividad**.
> Antes de correr el proyecto tras un periodo de inactividad, el administrador de la cuenta DEBE ingresar a supabase.com y hacer clic en **"Restore project"** o **"Unpause"** para despertar la base de datos. Si esto no se hace, el sistema arrojará un error de "Can't reach database server" en la consola.

---

## 2. Configuración y Ejecución del Backend (Servidor)

El Backend conecta la interfaz con la base de datos y provee la lógica del negocio.

1.  Abre una terminal y navega hasta la carpeta raíz del proyecto (`libreria-el-amigo`).
2.  Ingresa a la carpeta del servidor:
    ```bash
    cd backend
    ```
3.  Instala todas las dependencias necesarias ejecutando (Solo la primera vez):
    ```bash
    npm install
    ```
4.  **Sincronización de Base de Datos:** (Solo la primera vez). Regenera el cliente local para que reconozca las tablas de la nube ejecutando:
    ```bash
    npx prisma generate
    ```
5.  **Poblar la Base de Datos:** (Solo la primera vez que se descarga el proyecto). Para que el catálogo no aparezca vacío, carga los datos iniciales con:
    ```bash
    npx prisma db seed
    ```
6.  Una vez completado lo anterior, **enciende el servidor**:
    ```bash
    npm run dev
    ```

> [!TIP]
> Si todo está correcto, verás el mensaje: `Servidor Backend corriendo en el puerto 4000`. **Deja esta terminal abierta y minimizada.**

---

## 3. Configuración y Ejecución del Frontend (Interfaz)

El Frontend es la parte visual del sistema.

1.  Abre una **nueva ventana de terminal** (no cierres la del Backend).
2.  Asegúrate de estar ubicado en la carpeta principal del proyecto (`libreria-el-amigo`).
3.  Instala las dependencias (Solo la primera vez):
    ```bash
    npm install
    ```
4.  Inicia el servidor de desarrollo visual:
    ```bash
    npm run dev
    ```

> [!NOTE]
> La terminal te mostrará una URL local, generalmente `http://localhost:5173`. 

---

## 4. Acceso y Uso de la Aplicación

1.  Abre tu navegador web e ingresa a la URL proporcionada (`http://localhost:5173`).
2.  Ya puedes utilizar la aplicación.
3.  Para **apagar el sistema** cuando termines, ve a cada una de tus terminales y presiona las teclas `Ctrl + C`.

> [!IMPORTANT]
> **Gestión de Imágenes (Modo Local):**
> Al correr el proyecto de forma local, el botón de "subir archivo" no está configurado hacia la nube. Para agregar portadas a libros nuevos, tienes dos opciones: 
> 1. Usar un enlace público de internet (Ej: `https://.../foto.jpg`) al crear el libro.
> 2. Guardar manualmente la foto en formato JPG/PNG dentro de la carpeta local `libreria-el-amigo/public/libros/` y luego registrar el libro ingresando la ruta local (Ej: `/libros/mi_nueva_foto.jpg`).
