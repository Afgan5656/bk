const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function setupDatabase() {
  const connection = await mysql.createConnection({
    host: "127.0.0.1",
    user: "root",
    database: "db_bimbingan_konseling",
  });

  // Hash password admin123
  const hashedPassword = await bcrypt.hash('admin123', 10);

  // Hapus jika sudah ada
  await connection.execute("DELETE FROM users WHERE nomor_induk = 'admin'");

  // Insert admin dengan hash yang benar
  await connection.execute(
    "INSERT INTO users (nomor_induk, password, nama, role, status) VALUES (?, ?, ?, ?, ?)",
    ['admin', hashedPassword, 'Administrator', 'admin', 'approved']
  );

  console.log('Admin berhasil dibuat:');
  console.log('Nomor Induk: admin');
  console.log('Password: admin123');
  console.log('Hash:', hashedPassword);

  await connection.end();
}

setupDatabase();