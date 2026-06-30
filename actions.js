"use server"

import mysql from "mysql2/promise"
import bcrypt from "bcryptjs"

// Koneksi database
async function getConnection() {
  return await mysql.createConnection({
    host: "127.0.0.1",
    user: "root",
    database: "db_bimbingan_konseling",
  })
}

// Fungsi untuk hash password
async function hashPassword(password) {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

// Fungsi untuk verifikasi password
async function verifyPassword(password, hashedPassword) {
  return await bcrypt.compare(password, hashedPassword);
}

// Password default berdasarkan role
const DEFAULT_PASSWORD_MURID = "sekolah123"
const DEFAULT_PASSWORD_GURU = "smkbisa"

// ========== AUTHENTICATION ==========

// Login user
export async function loginUser(formData) {
  const nomorInduk = formData.get("nomor_induk")
  const password = formData.get("password")

  try {
    const connection = await getConnection()
    
    // Cari user berdasarkan nomor induk
    const [rows] = await connection.execute(
      "SELECT * FROM users WHERE nomor_induk = ?", 
      [nomorInduk]
    )
    
    await connection.end()

    if (rows.length === 0) {
      return { success: false, message: "Nomor induk tidak ditemukan" }
    }

    const user = rows[0]

    // Verifikasi password
    const isPasswordValid = await verifyPassword(password, user.password)
    if (!isPasswordValid) {
      return { success: false, message: "Password salah" }
    }

    // Cek status untuk guru dan murid
    if (user.role !== 'admin' && user.status !== 'approved') {
      return { 
        success: false, 
        message: user.status === 'pending' 
          ? "Akun menunggu persetujuan admin" 
          : "Akun ditolak oleh admin" 
      }
    }

    return { 
      success: true, 
      user: {
        id: user.id,
        nomor_induk: user.nomor_induk,
        nama: user.nama,
        role: user.role
      }
    }
  } catch (error) {
    console.error("Login error:", error)
    return { success: false, message: "Terjadi kesalahan saat login" }
  }
}

// Register user (hanya untuk admin membuat guru/murid)
export async function registerUser(formData) {
  const nomorInduk = formData.get("nomor_induk")
  const nama = formData.get("nama")
  const role = formData.get("role")

  try {
    const connection = await getConnection()
    
    // Cek apakah nomor induk sudah ada
    const [existingUsers] = await connection.execute(
      "SELECT id FROM users WHERE nomor_induk = ?", 
      [nomorInduk]
    )

    if (existingUsers.length > 0) {
      await connection.end()
      return { success: false, message: "Nomor induk sudah terdaftar" }
    }

    // Tentukan password default berdasarkan role
    let defaultPassword;
    if (role === 'guru') {
      defaultPassword = DEFAULT_PASSWORD_GURU;
    } else {
      defaultPassword = DEFAULT_PASSWORD_MURID;
    }

    // Hash password default
    const hashedPassword = await hashPassword(defaultPassword)

    // Insert user baru
    await connection.execute(
      "INSERT INTO users (nomor_induk, password, nama, role, status) VALUES (?, ?, ?, ?, ?)",
      [nomorInduk, hashedPassword, nama, role, role === 'admin' ? 'approved' : 'pending']
    )

    await connection.end()
    return { 
      success: true, 
      message: `User berhasil dibuat!<br>Nomor Induk: <strong>${nomorInduk}</strong><br>Password: <strong>${defaultPassword}</strong>` 
    }
  } catch (error) {
    console.error("Register error:", error)
    return { success: false, message: "Terjadi kesalahan saat membuat user" }
  }
}

// Reset password user
export async function resetUserPassword(id) {
  try {
    const connection = await getConnection()
    
    // Ambil data user termasuk role
    const [users] = await connection.execute(
      "SELECT nomor_induk, role FROM users WHERE id = ?", 
      [id]
    )
    
    if (users.length === 0) {
      await connection.end()
      return { success: false, message: "User tidak ditemukan" }
    }

    const user = users[0]
    const nomorInduk = user.nomor_induk
    
    // Tentukan password default berdasarkan role
    let defaultPassword;
    if (user.role === 'guru') {
      defaultPassword = DEFAULT_PASSWORD_GURU;
    } else {
      defaultPassword = DEFAULT_PASSWORD_MURID;
    }

    const hashedPassword = await hashPassword(defaultPassword)

    // Update password
    await connection.execute(
      "UPDATE users SET password = ? WHERE id = ?",
      [hashedPassword, id]
    )

    await connection.end()
    return { 
      success: true, 
      message: `Password berhasil direset!<br>Nomor Induk: <strong>${nomorInduk}</strong><br>Password Baru: <strong>${defaultPassword}</strong>` 
    }
  } catch (error) {
    console.error("Reset password error:", error)
    return { success: false, message: "Terjadi kesalahan saat reset password" }
  }
}

// ========== MASTER DATA USERS ==========

// Ambil semua users
export async function getAllUsers() {
  try {
    const connection = await getConnection()
    const [rows] = await connection.execute(
      "SELECT id, nomor_induk, nama, role, status, created_at FROM users ORDER BY role, nama"
    )
    await connection.end()
    
    // Konversi Date ke string
    const formattedRows = rows.map(user => ({
      ...user,
      created_at: user.created_at ? new Date(user.created_at).toLocaleDateString('id-ID') : ''
    }))
    
    return formattedRows
  } catch (error) {
    console.error("Get users error:", error)
    return []
  }
}

// Update status user (approve/reject)
export async function updateUserStatus(id, status) {
  try {
    const connection = await getConnection()
    await connection.execute(
      "UPDATE users SET status = ? WHERE id = ?",
      [status, id]
    )
    await connection.end()
    return { success: true, message: "Status user berhasil diupdate" }
  } catch (error) {
    console.error("Update user status error:", error)
    return { success: false, message: "Terjadi kesalahan saat mengupdate status user" }
  }
}

// Hapus user
export async function deleteUser(id) {
  try {
    const connection = await getConnection()
    await connection.execute("DELETE FROM users WHERE id = ?", [id])
    await connection.end()
    return { success: true, message: "User berhasil dihapus" }
  } catch (error) {
    console.error("Delete user error:", error)
    return { success: false, message: "Terjadi kesalahan saat menghapus user" }
  }
}

// ========== JADWAL KONSULTASI ==========

// ========== JADWAL KONSULTASI ==========

// ... fungsi yang sudah ada ...

// Update jadwal konsultasi
export async function updateJadwalKonsultasi(formData) {
  const id = formData.get("id")
  const hari = formData.get("hari")
  const jamMulai = formData.get("jam_mulai")
  const jamSelesai = formData.get("jam_selesai")

  try {
    const connection = await getConnection()
    await connection.execute(
      "UPDATE jadwal_konsultasi SET hari = ?, jam_mulai = ?, jam_selesai = ? WHERE id = ?",
      [hari, jamMulai, jamSelesai, id]
    )
    await connection.end()
    return { success: true, message: "Jadwal berhasil diupdate" }
  } catch (error) {
    console.error("Update jadwal error:", error)
    return { success: false, message: "Terjadi kesalahan saat mengupdate jadwal" }
  }
}

// Ambil detail jadwal by ID
export async function getJadwalById(id) {
  try {
    const connection = await getConnection()
    const [rows] = await connection.execute(
      "SELECT * FROM jadwal_konsultasi WHERE id = ?",
      [id]
    )
    await connection.end()
    return rows.length > 0 ? rows[0] : null
  } catch (error) {
    console.error("Get jadwal by id error:", error)
    return null
  }
}

// Ambil jadwal konsultasi guru
export async function getJadwalKonsultasi(guruId) {
  try {
    const connection = await getConnection()
    const [rows] = await connection.execute(
      "SELECT * FROM jadwal_konsultasi WHERE guru_id = ? ORDER BY hari, jam_mulai",
      [guruId]
    )
    await connection.end()
    return rows
  } catch (error) {
    console.error("Get jadwal error:", error)
    return []
  }
}

// Ambil jadwal konsultasi guru berdasarkan ID guru
export async function getJadwalKonsultasiByGuruId(guruId) {
  try {
    const connection = await getConnection()
    const [rows] = await connection.execute(
      "SELECT * FROM jadwal_konsultasi WHERE guru_id = ? ORDER BY hari, jam_mulai",
      [guruId]
    )
    await connection.end()
    return rows
  } catch (error) {
    console.error("Get jadwal by guru error:", error)
    return []
  }
}

// Cek apakah waktu konsultasi sesuai dengan jadwal guru
export async function validateJadwalKonsultasi(guruId, tanggal, waktu) {
  try {
    const connection = await getConnection()
    
    // Konversi tanggal ke hari
    const date = new Date(tanggal)
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
    const hari = days[date.getDay()]
    
    // Ambil jadwal guru untuk hari tersebut
    const [jadwal] = await connection.execute(
      "SELECT * FROM jadwal_konsultasi WHERE guru_id = ? AND hari = ?",
      [guruId, hari]
    )
    
    await connection.end()

    if (jadwal.length === 0) {
      return { 
        valid: false, 
        message: `Guru tidak memiliki jadwal konsultasi pada hari ${hari}` 
      }
    }

    // Cek apakah waktu konsultasi berada dalam rentang jadwal
    const waktuKonsultasi = waktu
    const jadwalTersedia = jadwal.find(j => 
      waktuKonsultasi >= j.jam_mulai && waktuKonsultasi <= j.jam_selesai
    )

    if (!jadwalTersedia) {
      const jadwalInfo = jadwal.map(j => `${j.jam_mulai} - ${j.jam_selesai}`).join(', ')
      return { 
        valid: false, 
        message: `Waktu konsultasi tidak sesuai jadwal. Jadwal tersedia: ${jadwalInfo}` 
      }
    }

    return { 
      valid: true, 
      jadwal_id: jadwalTersedia.id,
      message: "Jadwal valid" 
    }
  } catch (error) {
    console.error("Validate jadwal error:", error)
    return { valid: false, message: "Terjadi kesalahan saat validasi jadwal" }
  }
}

// Tambah jadwal konsultasi
export async function addJadwalKonsultasi(formData, guruId) {
  const hari = formData.get("hari")
  const jamMulai = formData.get("jam_mulai")
  const jamSelesai = formData.get("jam_selesai")

  try {
    const connection = await getConnection()
    await connection.execute(
      "INSERT INTO jadwal_konsultasi (guru_id, hari, jam_mulai, jam_selesai) VALUES (?, ?, ?, ?)",
      [guruId, hari, jamMulai, jamSelesai]
    )
    await connection.end()
    return { success: true, message: "Jadwal berhasil ditambahkan" }
  } catch (error) {
    console.error("Add jadwal error:", error)
    return { success: false, message: "Terjadi kesalahan saat menambah jadwal" }
  }
}

// Hapus jadwal konsultasi
export async function deleteJadwalKonsultasi(id) {
  try {
    const connection = await getConnection()
    await connection.execute("DELETE FROM jadwal_konsultasi WHERE id = ?", [id])
    await connection.end()
    return { success: true, message: "Jadwal berhasil dihapus" }
  } catch (error) {
    console.error("Delete jadwal error:", error)
    return { success: false, message: "Terjadi kesalahan saat menghapus jadwal" }
  }
}

// Ambil jadwal guru untuk ditampilkan ke murid
export async function getJadwalGuruForMurid(guruId) {
  try {
    const connection = await getConnection()
    const [rows] = await connection.execute(
      `SELECT j.*, u.nama as guru_nama 
       FROM jadwal_konsultasi j 
       JOIN users u ON j.guru_id = u.id 
       WHERE j.guru_id = ? 
       ORDER BY 
         FIELD(j.hari, 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'),
         j.jam_mulai`,
      [guruId]
    )
    await connection.end()
    return rows
  } catch (error) {
    console.error("Get jadwal guru for murid error:", error)
    return []
  }
}

// ========== TRANSAKSI KONSULTASI ==========

// Ambil semua guru yang tersedia
export async function getAllGuru() {
  try {
    const connection = await getConnection()
    const [rows] = await connection.execute(
      "SELECT id, nomor_induk, nama FROM users WHERE role = 'guru' AND status = 'approved'"
    )
    await connection.end()
    return rows
  } catch (error) {
    console.error("Get guru error:", error)
    return []
  }
}

// Buat permintaan konsultasi (VERSI UPDATE DENGAN VALIDASI JADWAL)
export async function createKonsultasi(formData, muridId) {
  const guruId = formData.get("guru_id")
  const topik = formData.get("topik")
  const deskripsi = formData.get("deskripsi")
  const tanggal = formData.get("tanggal")
  const waktu = formData.get("waktu")

  try {
    // Validasi jadwal terlebih dahulu
    const validation = await validateJadwalKonsultasi(guruId, tanggal, waktu)
    
    if (!validation.valid) {
      return { success: false, message: validation.message }
    }

    const connection = await getConnection()
    
    // Insert konsultasi dengan jadwal_id
    await connection.execute(
      "INSERT INTO konsultasi (murid_id, guru_id, jadwal_id, topik, deskripsi, tanggal_konsultasi, waktu_konsultasi) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [muridId, guruId, validation.jadwal_id, topik, deskripsi, tanggal, waktu]
    )
    
    await connection.end()
    return { success: true, message: "Permintaan konsultasi berhasil dikirim" }
  } catch (error) {
    console.error("Create konsultasi error:", error)
    return { success: false, message: "Terjadi kesalahan saat mengirim permintaan konsultasi" }
  }
}

// Ambil konsultasi berdasarkan role
export async function getKonsultasi(userId, role) {
  try {
    const connection = await getConnection()
    let query = ""
    let params = []

    if (role === 'murid') {
      query = `
        SELECT k.*, u.nama as guru_nama 
        FROM konsultasi k 
        JOIN users u ON k.guru_id = u.id 
        WHERE k.murid_id = ? 
        ORDER BY k.created_at DESC`
      params = [userId]
    } else if (role === 'guru') {
      query = `
        SELECT k.*, u.nama as murid_nama 
        FROM konsultasi k 
        JOIN users u ON k.murid_id = u.id 
        WHERE k.guru_id = ? 
        ORDER BY k.created_at DESC`
      params = [userId]
    } else { // admin
      query = `
        SELECT k.*, 
               murid.nama as murid_nama, 
               guru.nama as guru_nama 
        FROM konsultasi k 
        JOIN users murid ON k.murid_id = murid.id 
        JOIN users guru ON k.guru_id = guru.id 
        ORDER BY k.created_at DESC`
    }

    const [rows] = await connection.execute(query, params)
    await connection.end()
    
    // Format Date fields
    const formattedRows = rows.map(konsultasi => ({
      ...konsultasi,
      created_at: konsultasi.created_at ? new Date(konsultasi.created_at).toLocaleDateString('id-ID') : '',
      tanggal_konsultasi: konsultasi.tanggal_konsultasi ? new Date(konsultasi.tanggal_konsultasi).toLocaleDateString('id-ID') : ''
    }))
    
    return formattedRows
  } catch (error) {
    console.error("Get konsultasi error:", error)
    return []
  }
}

// Update status konsultasi
export async function updateKonsultasiStatus(id, status) {
  try {
    const connection = await getConnection()
    await connection.execute(
      "UPDATE konsultasi SET status = ? WHERE id = ?",
      [status, id]
    )
    await connection.end()
    return { success: true, message: "Status konsultasi berhasil diupdate" }
  } catch (error) {
    console.error("Update konsultasi status error:", error)
    return { success: false, message: "Terjadi kesalahan saat mengupdate status konsultasi" }
  }
}