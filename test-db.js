import { db } from './js/db.js';

async function test() {
  console.log('🔄 Iniciando prueba de conexión...\n');
  
  try {
    // 1. Probar conexión básica
    console.log('1️⃣ Probando conexión a Supabase...');
    const clientes = await db.getClientes();
    console.log('✅ Conexión exitosa!\n');
    
    // 2. Mostrar clientes
    console.log('2️⃣ Clientes en la base de datos:');
    if (clientes.length === 0) {
      console.log('   ⚠️  No hay clientes registrados');
    } else {
      console.table(clientes);
    }
    console.log(`   Total: ${clientes.length} cliente(s)\n`);
    
    // 3. Mostrar préstamos
    console.log('3️⃣ Préstamos en la base de datos:');
    const prestamos = await db.getPrestamos();
    if (prestamos.length === 0) {
      console.log('   ⚠️  No hay préstamos registrados');
    } else {
      console.table(prestamos);
    }
    console.log(`   Total: ${prestamos.length} préstamo(s)\n`);
    
    // 4. Mostrar pagos
    console.log('4️⃣ Pagos en la base de datos:');
    const pagos = await db.getPagos();
    if (pagos.length === 0) {
      console.log('   ⚠️  No hay pagos registrados');
    } else {
      console.table(pagos);
    }
    console.log(`   Total: ${pagos.length} pago(s)\n`);
    
    console.log('✅ Prueba completada exitosamente!');
    
  } catch (error) {
    console.error('\n❌ ERROR DE CONEXIÓN:');
    console.error('Mensaje:', error.message);
    console.error('Detalles:', error);
    
    // Ayuda de diagnóstico
    console.log('\n🔍 DIAGNÓSTICO:');
    console.log('- Verifica que el connection string en js/db.js sea correcto');
    console.log('- Verifica que las tablas existan en Supabase');
    console.log('- Verifica tu conexión a internet');
    console.log('- Verifica que el password no tenga caracteres especiales sin escapar');
  }
  
  process.exit();
}

test();