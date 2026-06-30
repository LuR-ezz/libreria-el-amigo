import { PrismaClient } from '@prisma/client';
import "dotenv/config";
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function main() {
  // 1. Crear Dueño (Administrador por defecto)
  const dueno = await prisma.dueno.upsert({
    where: { dni: '12345678' },
    update: {},
    create: {
      dni: '12345678',
      nombres: 'Wilson Saulo',
      apellidos: 'Rodríguez Polo',
      passwordHash: 'elamigo2026', // Contraseña antigua de AuthContext
      telefono: '999888777'
    }
  });

  console.log('Dueño creado/verificado.');

  // 2. Leer libros actuales desde el archivo de frontend
  const booksFilePath = path.join(__dirname, '../../src/data/books.js');
  let booksContent = fs.readFileSync(booksFilePath, 'utf-8');
  
  // Hack simple para evaluar un ES Module en CommonJS de Node de manera rápida
  booksContent = booksContent.replace(/export const /g, 'exports.');
  const tmpPath = path.join(__dirname, 'tmpBooks.js');
  fs.writeFileSync(tmpPath, booksContent);
  const data = require('./tmpBooks.js');
  const initialBooks = data.initialBooks;
  fs.unlinkSync(tmpPath);

  // 3. Crear una Sección por defecto
  const seccion = await prisma.seccion.upsert({
    where: { nombre: 'General' },
    update: {},
    create: { nombre: 'General', descripcion: 'Sección General' }
  });

  // 4. Migrar los libros y sus relaciones
  for (const b of initialBooks) {
    // Buscar o crear Editorial
    let editorial = await prisma.editorial.findFirst({ where: { nombre: b.editorial } });
    if (!editorial) {
      editorial = await prisma.editorial.create({ data: { nombre: b.editorial } });
    }

    // Buscar o crear Area (Categoría)
    let area = await prisma.area.findFirst({ where: { nombre: b.categoria } });
    if (!area) {
      area = await prisma.area.create({ data: { nombre: b.categoria, seccionId: seccion.id } });
    }

    // Buscar o crear Autor (Lo guardaremos todo en nombres por simplificación de la data antigua)
    let autor = await prisma.autor.findFirst({ where: { nombres: b.autor } });
    if (!autor) {
      autor = await prisma.autor.create({ data: { nombres: b.autor, apellidos: '' } });
    }

    // Crear el Libro
    const libro = await prisma.libro.findFirst({ where: { titulo: b.titulo } });
    if (!libro) {
      await prisma.libro.create({
        data: {
          titulo: b.titulo,
          descripcion: b.descripcion || '',
          precio: b.precio,
          stock: b.stock,
          imagen: b.imagen || '',
          areaId: area.id,
          editorialId: editorial.id,
          Autores: {
            create: { autorId: autor.id }
          }
        }
      });
      console.log(`Libro migrado: ${b.titulo}`);
    }
  }

  console.log('¡Población de base de datos finalizada exitosamente!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
