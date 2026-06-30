import { Router } from 'express';
import { prisma } from '../db';

export const inventarioRouter = Router();

// GET /api/inventario/books - Catálogo completo
inventarioRouter.get('/books', async (req, res) => {
  try {
    const libros = await prisma.libro.findMany({
      include: {
        Area: { include: { Seccion: true } },
        Editorial: true,
        Autores: { include: { Autor: true } }
      }
    });
    res.json(libros);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener libros' });
  }
});

// GET /api/inventario/logs - Historial del Kardex
inventarioRouter.get('/logs', async (req, res) => {
  try {
    // Extraemos movimientos de salidas (Pedidos Entregados)
    const ventas = await prisma.detallePedido.findMany({
      where: { Pedido: { estado: 'Entregado' } },
      include: { Pedido: true }
    });
    
    const logsVentas = ventas.map(v => ({
      id: `v-${v.pedidoId}-${v.libroId}`,
      bookId: v.libroId,
      amount: v.cantidad,
      type: 'out',
      reason: `Venta Consolidada (Pedido #${v.pedidoId})`,
      date: v.Pedido.fecha
    }));

    const abastecimientos = await prisma.detalleAbastecimiento.findMany({
      include: { Abastecimiento: true }
    });

    const logsAbastecimientos = abastecimientos.map(a => ({
      id: `a-${a.abastecimientoId}-${a.libroId}`,
      bookId: a.libroId,
      amount: a.cantidadRecibida,
      type: 'in',
      reason: `Abastecimiento (ID #${a.abastecimientoId})`,
      date: a.Abastecimiento.fechaRecepcion
    }));

    const allLogs = [...logsVentas, ...logsAbastecimientos].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    res.json(allLogs);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener logs del kardex' });
  }
});

// GET /api/inventario/metadata - Datos para formularios
inventarioRouter.get('/metadata', async (req, res) => {
  try {
    const autores = await prisma.autor.findMany();
    const editoriales = await prisma.editorial.findMany();
    const areas = await prisma.area.findMany();
    res.json({ autores, editoriales, areas });
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener metadata' });
  }
});

// POST /api/inventario/books - CU01 Registrar Libro
inventarioRouter.post('/books', async (req, res) => {
  const { titulo, descripcion, edicion, anio, isbn, precio, stock, areaId, editorialId, autorIds } = req.body;
  try {
    const nuevoLibro = await prisma.libro.create({
      data: {
        titulo,
        descripcion,
        edicion,
        anio,
        isbn,
        precio,
        stock,
        areaId,
        editorialId,
        Autores: {
          create: autorIds.map((id: number) => ({ autorId: id }))
        }
      },
      include: {
        Autores: true
      }
    });
    res.status(201).json(nuevoLibro);
  } catch (error) {
    res.status(400).json({ error: 'Error al crear libro', detalle: String(error) });
  }
});

// PUT /api/inventario/books/:id/stock - CU05 Actualizar Stock
inventarioRouter.put('/books/:id/stock', async (req, res) => {
  const { id } = req.params;
  const { cantidadAgregar } = req.body;
  
  if (cantidadAgregar <= 0) {
    return res.status(400).json({ error: 'La cantidad debe ser positiva' });
  }

  try {
    const libroActualizado = await prisma.libro.update({
      where: { id: Number(id) },
      data: {
        stock: { increment: cantidadAgregar }
      }
    });
    // Nota: Aquí se debería insertar en Abastecimiento y DetalleAbastecimiento según la regla de negocio.
    res.json(libroActualizado);
  } catch (error) {
    res.status(400).json({ error: 'Error al actualizar stock', detalle: String(error) });
  }
});

// PUT /api/inventario/books/:id - Actualizar Libro completo
inventarioRouter.put('/books/:id', async (req, res) => {
  const { id } = req.params;
  const { titulo, descripcion, precio, stock, imagen } = req.body;
  
  try {
    const libroActualizado = await prisma.libro.update({
      where: { id: Number(id) },
      data: {
        titulo,
        descripcion,
        precio: precio ? Number(precio) : undefined,
        stock: stock !== undefined ? Number(stock) : undefined,
        imagen
      }
    });
    res.json(libroActualizado);
  } catch (error) {
    res.status(400).json({ error: 'Error al actualizar libro', detalle: String(error) });
  }
});

// DELETE /api/inventario/books/:id - Eliminar Libro
inventarioRouter.delete('/books/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    // Primero eliminar dependencias si las hay (ej. autores)
    await prisma.libroAutor.deleteMany({
      where: { libroId: Number(id) }
    });

    const libroEliminado = await prisma.libro.delete({
      where: { id: Number(id) }
    });
    res.json({ success: true, libro: libroEliminado });
  } catch (error) {
    res.status(400).json({ error: 'Error al eliminar libro', detalle: String(error) });
  }
});

// POST /api/inventario/abastecimiento - Registrar Abastecimiento
inventarioRouter.post('/abastecimiento', async (req, res) => {
  const { proveedor, libros } = req.body;

  try {
    const dbProveedor = await prisma.proveedor.upsert({
      where: { ruc: proveedor.ruc },
      update: {
        razonSocial: proveedor.razonSocial,
        direccion: proveedor.direccion || null,
        telefono: proveedor.telefono || ''
      },
      create: {
        ruc: proveedor.ruc,
        razonSocial: proveedor.razonSocial,
        direccion: proveedor.direccion || null,
        telefono: proveedor.telefono || ''
      }
    });

    let dueno = await prisma.dueno.findFirst();
    if (!dueno) {
      dueno = await prisma.dueno.create({
        data: { dni: '00000000', nombres: 'Admin', apellidos: 'Libreria', passwordHash: 'admin' }
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const nuevoAbastecimiento = await tx.abastecimiento.create({
        data: {
          proveedorId: dbProveedor.id,
          duenoId: dueno.id,
          fechaRecepcion: new Date(),
          DetallesAbastecimiento: {
            create: libros.map((l: any) => ({
              libroId: l.id,
              cantidadRecibida: l.cantidad
            }))
          }
        }
      });

      for (const l of libros) {
        await tx.libro.update({
          where: { id: l.id },
          data: { stock: { increment: l.cantidad } }
        });
      }

      return nuevoAbastecimiento;
    });

    res.status(201).json(result);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: 'Error al registrar abastecimiento', detalle: String(error) });
  }
});
