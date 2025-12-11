// js/db.js - Configuración de base de datos Supabase

import postgres from 'postgres';

// REEMPLAZA ESTA URL CON TU CONNECTION STRING DE SUPABASE
const connectionString = 'postgresql://postgres.aeukfjqzslolmyjbvupv:iyF5jSBiVA%25bT%2Ae@aws-1-us-east-2.pooler.supabase.com:5432/postgres';

const sql = postgres(connectionString, {
  max: 10, // Máximo de conexiones
  idle_timeout: 20,
  connect_timeout: 10,
});

// Funciones para interactuar con la BD
export const db = {
  // ===== CLIENTES =====
  async getClientes() {
    return await sql`SELECT * FROM Clientes ORDER BY id DESC`;
  },

  async getClienteByDocumento(documento) {
    const [cliente] = await sql`
      SELECT * FROM Clientes 
      WHERE documento_identidad = ${documento}
    `;
    return cliente;
  },

  async createCliente(data) {
    const [cliente] = await sql`
      INSERT INTO Clientes (nombre, apellido, documento_identidad, telefono, email)
      VALUES (${data.nombre}, ${data.apellido}, ${data.documento}, ${data.telefono}, ${data.email})
      RETURNING *
    `;
    return cliente;
  },

  // ===== PRÉSTAMOS =====
  async getPrestamos() {
    return await sql`
      SELECT p.*, 
             CONCAT(c.nombre, ' ', c.apellido) as cliente_nombre,
             c.documento_identidad
      FROM Prestamos p
      LEFT JOIN Clientes c ON p.cliente_id = c.id
      ORDER BY p.fecha_desembolso DESC
    `;
  },

  async getPrestamoById(id) {
    const [prestamo] = await sql`
      SELECT p.*, 
             CONCAT(c.nombre, ' ', c.apellido) as cliente_nombre,
             c.documento_identidad,
             c.telefono,
             c.email
      FROM Prestamos p
      LEFT JOIN Clientes c ON p.cliente_id = c.id
      WHERE p.id = ${id}
    `;
    return prestamo;
  },

  async createPrestamo(data) {
    const [prestamo] = await sql`
      INSERT INTO Prestamos (
        cliente_id, monto_original, saldo_actual, tea, plazo_meses,
        cuota_mensual, cuotas_pagadas, mora_acumulada, fecha_desembolso,
        analista, estado
      )
      VALUES (
        ${data.cliente_id}, ${data.monto}, ${data.monto}, ${data.tea},
        ${data.plazo}, ${data.cuota}, 0, 0, ${data.fecha}, ${data.analista}, 'activo'
      )
      RETURNING *
    `;
    return prestamo;
  },

  async updatePrestamo(id, data) {
    const [prestamo] = await sql`
      UPDATE Prestamos
      SET 
        saldo_actual = ${data.saldo},
        cuotas_pagadas = ${data.cuotasPagadas},
        mora_acumulada = ${data.moraAcumulada},
        estado = ${data.estado}
      WHERE id = ${id}
      RETURNING *
    `;
    return prestamo;
  },

  // ===== PAGOS =====
  async getPagos() {
    return await sql`
      SELECT p.*, 
             pr.id as prestamo_id,
             CONCAT(c.nombre, ' ', c.apellido) as cliente_nombre,
             c.documento_identidad
      FROM Pagos p
      LEFT JOIN Prestamos pr ON p.prestamo_id = pr.id
      LEFT JOIN Clientes c ON pr.cliente_id = c.id
      ORDER BY p.fecha_pago DESC
    `;
  },

  async createPago(data) {
    const [pago] = await sql`
      INSERT INTO Pagos (
        prestamo_id, monto_total, monto_mora, monto_capital,
        monto_efectivo, monto_transferencia, fecha_pago, numero_recibo
      )
      VALUES (
        ${data.prestamoId}, ${data.total}, ${data.mora}, ${data.capital},
        ${data.efectivo}, ${data.cuenta}, ${data.fecha}, ${data.recibo}
      )
      RETURNING *
    `;
    return pago;
  },

  // ===== CIERRES DE CAJA =====
  async getCierresCaja() {
    return await sql`
      SELECT * FROM CierresCaja ORDER BY fecha DESC
    `;
  },

  async createCierreCaja(data) {
    const [cierre] = await sql`
      INSERT INTO CierresCaja (
        fecha, usuario, sistema_efectivo, sistema_cuenta,
        fisico_efectivo, fisico_cuenta, diferencia_total,
        total_recaudado, cantidad_pagos, observaciones
      )
      VALUES (
        ${data.fecha}, ${data.usuario}, ${data.sistemaEfectivo},
        ${data.sistemaCuenta}, ${data.fisicoEfectivo}, ${data.fisicoCuenta},
        ${data.difTotal}, ${data.totalRecaudado}, ${data.cantidadPagos},
        ${data.observaciones}
      )
      RETURNING *
    `;
    return cierre;
  }
};

export default sql;