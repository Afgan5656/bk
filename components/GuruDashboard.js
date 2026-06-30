"use client"

import { useState, useEffect } from 'react'
import { 
  getJadwalKonsultasi, 
  addJadwalKonsultasi, 
  deleteJadwalKonsultasi,
  updateJadwalKonsultasi,
  getJadwalById,
  getKonsultasi,
  updateKonsultasiStatus
} from '../actions'

export default function GuruDashboard({ userId }) {
  const [jadwalList, setJadwalList] = useState([])
  const [konsultasiList, setKonsultasiList] = useState([])
  const [showJadwalForm, setShowJadwalForm] = useState(false)
  const [showEditForm, setShowEditForm] = useState(false)
  const [editingJadwal, setEditingJadwal] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const [jadwal, konsultasi] = await Promise.all([
      getJadwalKonsultasi(userId),
      getKonsultasi(userId, 'guru')
    ])
    setJadwalList(jadwal)
    setKonsultasiList(konsultasi)
  }

  const handleAddJadwal = async (e) => {
    e.preventDefault()
    setLoading(true)

    const result = await addJadwalKonsultasi(new FormData(e.target), userId)
    
    if (result.success) {
      setMessage('Jadwal berhasil ditambahkan')
      setShowJadwalForm(false)
      await loadData()
    } else {
      setMessage(result.message)
    }
    setLoading(false)
  }

  const handleEditJadwal = async (jadwal) => {
    setLoading(true)
    // Ambil data jadwal yang akan diedit
    const jadwalData = await getJadwalById(jadwal.id)
    setEditingJadwal(jadwalData)
    setShowEditForm(true)
    setLoading(false)
  }

  const handleUpdateJadwal = async (e) => {
    e.preventDefault()
    setLoading(true)

    const result = await updateJadwalKonsultasi(new FormData(e.target))
    
    if (result.success) {
      setMessage('Jadwal berhasil diupdate')
      setShowEditForm(false)
      setEditingJadwal(null)
      await loadData()
    } else {
      setMessage(result.message)
    }
    setLoading(false)
  }

  const handleDeleteJadwal = async (id) => {
    if (confirm('Apakah Anda yakin ingin menghapus jadwal ini?')) {
      setLoading(true)
      const result = await deleteJadwalKonsultasi(id)
      if (result.success) {
        setMessage('Jadwal berhasil dihapus')
        await loadData()
      } else {
        setMessage(result.message)
      }
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (id, status) => {
    setLoading(true)
    const result = await updateKonsultasiStatus(id, status)
    if (result.success) {
      setMessage('Status konsultasi berhasil diupdate')
      await loadData()
    } else {
      setMessage(result.message)
    }
    setLoading(false)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'diterima': return 'bg-green-100 text-green-800'
      case 'ditolak': return 'bg-red-100 text-red-800'
      case 'selesai': return 'bg-blue-100 text-blue-800'
      default: return 'bg-yellow-100 text-yellow-800'
    }
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-600 mb-6">Dashboard Guru BK</h1>
      
      {message && (
        <div className={`mb-4 p-3 rounded ${message.includes('berhasil') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <div className="mb-6 p-4 bg-green-50 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-600 mb-2">Info Jadwal Anda</h3>
        <p className="text-sm text-green-600">
          Murid hanya dapat mengajukan konsultasi sesuai dengan jadwal yang telah Anda tentukan.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Jadwal Konsultasi */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold text-gray-600">Jadwal Konsultasi</h2>
            <button
              onClick={() => setShowJadwalForm(!showJadwalForm)}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              {showJadwalForm ? 'Batal' : 'Tambah Jadwal'}
            </button>
          </div>

          {showJadwalForm && (
            <form onSubmit={handleAddJadwal} className="mb-6 p-4 border rounded">
              <h3 className="text-lg font-semibold mb-3 text-gray-600">Tambah Jadwal Baru</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                <select name="hari" required className="border p-2 rounded text-gray-600">
                  <option value="">Pilih Hari</option>
                  {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'].map(day => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
                <input
                  type="time"
                  name="jam_mulai"
                  required
                  className="border p-2 rounded text-gray-600"
                />
                <input
                  type="time"
                  name="jam_selesai"
                  required
                  className="border p-2 rounded text-gray-600"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50"
              >
                {loading ? 'Menambah...' : 'Tambah Jadwal'}
              </button>
            </form>
          )}

          {showEditForm && editingJadwal && (
            <form onSubmit={handleUpdateJadwal} className="mb-6 p-4 border rounded bg-yellow-50">
              <h3 className="text-lg font-semibold mb-3 text-gray-600">Edit Jadwal</h3>
              <input type="hidden" name="id" value={editingJadwal.id} />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                <select 
                  name="hari" 
                  required 
                  className="border p-2 rounded text-gray-600"
                  defaultValue={editingJadwal.hari}
                >
                  <option value="">Pilih Hari</option>
                  {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'].map(day => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
                <input
                  type="time"
                  name="jam_mulai"
                  required
                  className="border p-2 rounded text-gray-600"
                  defaultValue={editingJadwal.jam_mulai}
                />
                <input
                  type="time"
                  name="jam_selesai"
                  required
                  className="border p-2 rounded text-gray-600"
                  defaultValue={editingJadwal.jam_selesai}
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50"
                >
                  {loading ? 'Mengupdate...' : 'Update Jadwal'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditForm(false)
                    setEditingJadwal(null)
                  }}
                  className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                >
                  Batal
                </button>
              </div>
            </form>
          )}

          <div className="bg-white shadow-md rounded">
            <table className="min-w-full">
              <thead>
                <tr className="bg-gray-200">
                  <th className="py-2 px-4 border text-gray-600">Hari</th>
                  <th className="py-2 px-4 border text-gray-600">Jam</th>
                  <th className="py-2 px-4 border text-gray-600">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {jadwalList.map((jadwal) => (
                  <tr key={jadwal.id} className="hover:bg-gray-50">
                    <td className="py-2 px-4 border text-gray-600">{jadwal.hari}</td>
                    <td className="py-2 px-4 border text-gray-600">
                      {jadwal.jam_mulai} - {jadwal.jam_selesai}
                    </td>
                    <td className="py-2 px-4 border">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditJadwal(jadwal)}
                          disabled={loading}
                          className="bg-yellow-500 text-white px-2 py-1 rounded text-sm hover:bg-yellow-600 disabled:opacity-50"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteJadwal(jadwal.id)}
                          disabled={loading}
                          className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600 disabled:opacity-50"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {jadwalList.length === 0 && (
                  <tr>
                    <td colSpan="3" className="py-4 px-4 border text-center text-gray-500">
                      Belum ada jadwal konsultasi
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Permintaan Konsultasi */}
        <div>
          <h2 className="text-2xl font-semibold text-gray-600 mb-4">Permintaan Konsultasi</h2>
          <div className="bg-white shadow-md rounded">
            <table className="min-w-full">
              <thead>
                <tr className="bg-gray-200">
                  <th className="py-2 px-4 border text-gray-600">Murid</th>
                  <th className="py-2 px-4 border text-gray-600">Topik</th>
                  <th className="py-2 px-4 border text-gray-600">Tanggal</th>
                  <th className="py-2 px-4 border text-gray-600">Status</th>
                  <th className="py-2 px-4 border text-gray-600">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {konsultasiList.map((konsultasi) => (
                  <tr key={konsultasi.id} className="hover:bg-gray-50">
                    <td className="py-2 px-4 border text-gray-600">{konsultasi.murid_nama}</td>
                    <td className="py-2 px-4 border text-gray-600">{konsultasi.topik}</td>
                    <td className="py-2 px-4 border text-gray-600">
                      {konsultasi.tanggal_konsultasi} {konsultasi.waktu_konsultasi}
                    </td>
                    <td className="py-2 px-4 border">
                      <span className={`px-2 py-1 rounded text-xs ${getStatusColor(konsultasi.status)}`}>
                        {konsultasi.status}
                      </span>
                    </td>
                    <td className="py-2 px-4 border">
                      {konsultasi.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleUpdateStatus(konsultasi.id, 'diterima')}
                            disabled={loading}
                            className="bg-green-500 text-white px-2 py-1 rounded text-sm mr-1 hover:bg-green-600 disabled:opacity-50"
                          >
                            Terima
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(konsultasi.id, 'ditolak')}
                            disabled={loading}
                            className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600 disabled:opacity-50"
                          >
                            Tolak
                          </button>
                        </>
                      )}
                      {konsultasi.status === 'diterima' && (
                        <button
                          onClick={() => handleUpdateStatus(konsultasi.id, 'selesai')}
                          disabled={loading}
                          className="bg-blue-500 text-white px-2 py-1 rounded text-sm hover:bg-blue-600 disabled:opacity-50"
                        >
                          Selesai
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {konsultasiList.length === 0 && (
                  <tr>
                    <td colSpan="5" className="py-4 px-4 border text-center text-gray-500">
                      Belum ada permintaan konsultasi
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}