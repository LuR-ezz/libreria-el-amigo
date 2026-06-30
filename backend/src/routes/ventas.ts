import { Router } from 'express';
import { prisma } from '../db';

export const ventasRouter = Router();

// GET /api/ventas/orders - Listar Pedidos (Para Admin)
ventasRouter.get('/orders', async (req, res) => {
  try {
    const pedidos = await prisma.pedido.findMany({
      include: {
        Cliente: true,
        DetallesPedido: {
          include: { Libro: true }
        }
      },
      orderBy: { fecha: 'desc' }
    });
    res.json(pedidos);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener pedidos' });
  }
});

// GET /api/ventas/clients - Listar Clientes (Para CRM)
ventasRouter.get('/clients', async (req, res) => {
  try {
    const clientes = await prisma.cliente.findMany({
      include: {
        Pedidos: {
          include: { DetallesPedido: true }
        }
      }
    });

    const clientsData = clientes.map(c => {
      const pedidosTotales = c.Pedidos.length;
      
      const montoGastado = c.Pedidos.reduce((sum, p) => 
        sum + p.DetallesPedido.reduce((sub, d) => sub + Number(d.subtotal), 0)
      , 0);

      const lastOrder = c.Pedidos.sort((a, b) => b.fecha.getTime() - a.fecha.getTime())[0];

      return {
        id: c.id,
        nombre: `${c.nombres} ${c.apellidos}`.trim(),
        telefono: c.telefono,
        pedidos: pedidosTotales,
        montoGastado,
        ultimaCompra: lastOrder ? lastOrder.fecha : null
      };
    });

    res.json(clientsData);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener clientes' });
  }
});

interface LibroPedido {
  libroId: number;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

interface ClienteData {
  dni: string;
  nombres: string;
  apellidos: string;
  telefono: string;
}

// POST /api/ventas/orders - CU03 Generar Pedido
ventasRouter.post('/orders', async (req, res) => {
  const { cliente, libros } = req.body as { cliente: ClienteData, libros: LibroPedido[] }; 
  
  try {
    const result = await prisma.$transaction(async (tx) => {
      // Buscar o crear cliente
      const dbCliente = await tx.cliente.upsert({
        where: { dni: cliente.dni },
        update: {
          nombres: cliente.nombres,
          apellidos: cliente.apellidos,
          telefono: cliente.telefono
        },
        create: {
          dni: cliente.dni,
          nombres: cliente.nombres,
          apellidos: cliente.apellidos,
          telefono: cliente.telefono
        }
      });

      // Crear pedido
      const nuevoPedido = await tx.pedido.create({
        data: {
          clienteId: dbCliente.id,
          estado: 'Pendiente',
          DetallesPedido: {
            create: libros
          }
        }
      });
      return nuevoPedido;
    });

    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ error: 'Error al registrar pedido', detalle: String(error) });
  }
});

// PUT /api/ventas/orders/:id/deliver - CU04 Confirmar Entrega
ventasRouter.put('/orders/:id/deliver', async (req, res) => {
  const { id } = req.params;

  try {
    const pedido = await prisma.pedido.findUnique({
      where: { id: Number(id) },
      include: { DetallesPedido: true }
    });

    if (!pedido || pedido.estado === 'Entregado') {
      return res.status(400).json({ error: 'Pedido no encontrado o ya entregado' });
    }

    // Transacción: Marcar como entregado y restar stock
    const result = await prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.pedido.update({
        where: { id: Number(id) },
        data: { estado: 'Entregado' }
      });

      for (const detalle of pedido!.DetallesPedido) {
        await tx.libro.update({
          where: { id: detalle.libroId },
          data: { stock: { decrement: detalle.cantidad } }
        });
      }

      return updatedOrder;
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Error al confirmar entrega', detalle: String(error) });
  }
});
