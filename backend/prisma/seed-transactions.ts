import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log("Generando datos masivos de prueba para CRM y Kardex...");

  // 1. Array de Clientes Ficticios
  const clientesData = [
    { dni: '76543210', nombres: 'JUAN', apellidos: 'PEREZ', telefono: '999888777' },
    { dni: '87654321', nombres: 'MARIA', apellidos: 'LOPEZ', telefono: '911222333' },
    { dni: '45612378', nombres: 'CARLOS', apellidos: 'SANCHEZ', telefono: '988777666' },
    { dni: '12378945', nombres: 'LUISA', apellidos: 'FERNANDEZ', telefono: '966555444' },
    { dni: '78945612', nombres: 'JORGE', apellidos: 'MARTINEZ', telefono: '922111000' },
    { dni: '32165498', nombres: 'ANA', apellidos: 'TORRES', telefono: '933222111' },
  ];

  const dbClientes = [];
  for (const c of clientesData) {
    const cl = await prisma.cliente.upsert({
      where: { dni: c.dni },
      update: {},
      create: c
    });
    dbClientes.push(cl);
  }

  // 2. Traer libros
  const libros = await prisma.libro.findMany({ take: 10 });
  if (libros.length < 3) return;

  // 3. Crear 15 pedidos (Mezcla de Pendientes y Entregados)
  for (let i = 0; i < 15; i++) {
    const randomCliente = dbClientes[Math.floor(Math.random() * dbClientes.length)];
    const randomLibro = libros[Math.floor(Math.random() * libros.length)];
    const isEntregado = Math.random() > 0.3; // 70% Entregados, 30% Pendientes
    const qty = Math.floor(Math.random() * 3) + 1;

    await prisma.$transaction(async (tx) => {
      const pedido = await tx.pedido.create({
        data: {
          clienteId: randomCliente.id,
          estado: isEntregado ? 'Entregado' : 'Pendiente',
          fecha: new Date(Date.now() - Math.floor(Math.random() * 10) * 86400000), // Hace 0-10 días
          DetallesPedido: {
            create: [
              { libroId: randomLibro.id, cantidad: qty, precioUnitario: randomLibro.precio, subtotal: Number(randomLibro.precio) * qty }
            ]
          }
        }
      });

      if (isEntregado) {
        await tx.libro.update({
          where: { id: randomLibro.id },
          data: { stock: { decrement: qty } }
        });
      }
    });
  }

  // 4. Abastecimientos (Proveedores)
  const proveedores = [
    { ruc: '20123456789', razonSocial: 'EDITORIAL MEGA SAC', telefono: '01444555' },
    { ruc: '20987654321', razonSocial: 'DISTRIBUIDORA NORTE', telefono: '01333222' }
  ];

  const dbProveedores = [];
  for (const p of proveedores) {
    dbProveedores.push(await prisma.proveedor.upsert({
      where: { ruc: p.ruc },
      update: {},
      create: p
    }));
  }

  const dueno = await prisma.dueno.findFirst();

  if (dueno) {
    for (let i = 0; i < 4; i++) {
      const randomProveedor = dbProveedores[Math.floor(Math.random() * dbProveedores.length)];
      const randomLibro1 = libros[Math.floor(Math.random() * libros.length)];
      const randomLibro2 = libros[Math.floor(Math.random() * libros.length)];
      
      await prisma.$transaction(async (tx) => {
        await tx.abastecimiento.create({
          data: {
            proveedorId: randomProveedor.id,
            duenoId: dueno.id,
            fechaRecepcion: new Date(Date.now() - Math.floor(Math.random() * 15) * 86400000), 
            DetallesAbastecimiento: {
              create: [
                { libroId: randomLibro1.id, cantidadRecibida: 15 },
                { libroId: randomLibro2.id, cantidadRecibida: 20 }
              ]
            }
          }
        });

        await tx.libro.update({
          where: { id: randomLibro1.id },
          data: { stock: { increment: 15 } }
        });
        await tx.libro.update({
          where: { id: randomLibro2.id },
          data: { stock: { increment: 20 } }
        });
      });
    }
  }

  console.log("¡Volumen de datos masivo generado exitosamente!");
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
