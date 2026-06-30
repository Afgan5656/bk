"use client"

import { useState, useEffect } from 'react'
import { getAllGuru, createKonsultasi, getKonsultasi, getJadwalGuruForMurid } from '../actions'

export default function MuridDashboard({ userId }) {
  const [guruList, setGuruList] = useState([])
  const [konsultasiList, setKonsultasiList] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [selectedGuru, setSelectedGuru] = useState(null)
  const [jadwalGuru, setJadwalGuru] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const [guru, konsultasi] = await Promise.all([
      getAllGuru(),
      getKonsultasi(userId, 'murid')
    ])
    setGuruList(guru)
    setKonsultasiList(konsultasi)
  }

  const handlePilihGuru = async (guru) => {
    setSelectedGuru(guru)
    setLoading(true)
    
    // Ambil jadwal guru yang dipilih
    const jadwal = await getJadwalGuruForMurid(guru.id)
    setJadwalGuru(jadwal)
    
    setShowForm(true)
    setLoading(false)
  }

  const handleSubmitKonsultasi = async (e) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.target)
    formData.append('guru_id', selectedGuru.id)
    
    const result = await createKonsultasi(formData, userId)
    
    if (result.success) {
      setMessage('Permintaan konsultasi berhasil dikirim')
      setShowForm(false)
      setSelectedGuru(null)
      setJadwalGuru([])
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

  // Fungsi untuk mendapatkan nama hari dari tanggal
  const getHariFromDate = (tanggal) => {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
    const date = new Date(tanggal)
    return days[date.getDay()]
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6 text-gray-600">Dashboard Murid</h1>
      
      {message && (
        <div className={`mb-4 p-3 rounded ${message.includes('berhasil') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      {!showForm ? (
        <>
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-gray-600">Daftar Guru BK</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {guruList.map((guru) => (
                <div key={guru.id} className="border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                  <h3 className="text-lg font-semibold text-gray-600">{guru.nama}</h3>
                  <p className="text-gray-600">NIP: {guru.nomor_induk}</p>
                  <button
                    onClick={() => handlePilihGuru(guru)}
                    className="mt-3 bg-indigo-500 text-white px-4 py-2 rounded hover:bg-indigo-600"
                  >
                    Konsultasi
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-4 text-gray-600">Riwayat Konsultasi</h2>
            <div className="bg-white shadow-md rounded">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-gray-200">
                    <th className="py-2 px-4 border text-gray-600">No</th>
                    <th className="py-2 px-4 border text-gray-600">Guru</th>
                    <th className="py-2 px-4 border text-gray-600">Topik</th>
                    <th className="py-2 px-4 border text-gray-600">Tanggal</th>
                    <th className="py-2 px-4 border text-gray-600">Waktu</th>
                    <th className="py-2 px-4 border text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {konsultasiList.map((konsultasi, index) => (
                    <tr key={konsultasi.id} className="hover:bg-gray-50">
                      <td className="py-2 px-4 border text-gray-600">{index + 1}</td>
                      <td className="py-2 px-4 border text-gray-600">{konsultasi.guru_nama}</td>
                      <td className="py-2 px-4 border text-gray-600">{konsultasi.topik}</td>
                      <td className="py-2 px-4 border text-gray-600">
                        {konsultasi.tanggal_konsultasi}
                      </td>
                      <td className="py-2 px-4 border text-gray-600">
                        {konsultasi.waktu_konsultasi}
                      </td>
                      <td className="py-2 px-4 border text-gray-600">
                        <span className={`px-2 py-1 rounded text-xs ${getStatusColor(konsultasi.status)}`}>
                          {konsultasi.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold mb-4 text-gray-600">
            Konsultasi dengan {selectedGuru.nama}
          </h2>

          {/* Tampilkan Jadwal Guru */}
          {jadwalGuru.length > 0 && (
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="text-lg font-semibold mb-3 text-gray-600">Jadwal Konsultasi Guru</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {jadwalGuru.map((jadwal) => (
                  <div key={jadwal.id} className="bg-white p-3 rounded border">
                    <p className="font-medium text-gray-600">{jadwal.hari}</p>
                    <p className="text-gray-600">{jadwal.jam_mulai} - {jadwal.jam_selesai}</p>
                  </div>
                ))}
              </div>
              <p className="text-sm text-blue-600 mt-2">
                * Pilih tanggal dan waktu yang sesuai dengan jadwal di atas
              </p>
            </div>
          )}

          <form onSubmit={handleSubmitKonsultasi}>
            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Topik Konsultasi</label>
              <input
                type="text"
                name="topik"
                required
                className="w-full border p-2 rounded placeholder:text-gray-400"
                placeholder="Masukkan topik konsultasi"
              />
            </div>
            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Deskripsi</label>
              <textarea
                name="deskripsi"
                required
                rows="4"
                className="w-full border p-2 rounded placeholder:text-gray-400"
                placeholder="Jelaskan permasalahan atau hal yang ingin dikonsultasikan"
              ></textarea>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-gray-700 mb-2">Tanggal Konsultasi</label>
                <input
                  type="date"
                  name="tanggal"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full border p-2 rounded text-gray-400"
                  onChange={(e) => {
                    // Tampilkan hari yang dipilih
                    const hari = getHariFromDate(e.target.value)
                    console.log(`Hari yang dipilih: ${hari}`)
                  }}
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-2">Waktu Konsultasi</label>
                <input
                  type="time"
                  name="waktu"
                  required
                  className="w-full border p-2 rounded text-gray-400"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50"
              >
                {loading ? 'Mengirim...' : 'Kirim Permintaan'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false)
                  setSelectedGuru(null)
                  setJadwalGuru([])
                }}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}