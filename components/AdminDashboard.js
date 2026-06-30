"use client"

import { useState, useEffect } from 'react'
import { getAllUsers, updateUserStatus, deleteUser, registerUser, resetUserPassword } from '../actions'

export default function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    const data = await getAllUsers()
    setUsers(data)
  }

  const handleApprove = async (id) => {
    setLoading(true)
    const result = await updateUserStatus(id, 'approved')
    if (result.success) {
      setMessage('User berhasil disetujui')
      await loadUsers()
    } else {
      setMessage(result.message)
    }
    setLoading(false)
  }

  const handleReject = async (id) => {
    setLoading(true)
    const result = await updateUserStatus(id, 'rejected')
    if (result.success) {
      setMessage('User berhasil ditolak')
      await loadUsers()
    } else {
      setMessage(result.message)
    }
    setLoading(false)
  }

  const handleDelete = async (id) => {
    if (confirm('Apakah Anda yakin ingin menghapus user ini?')) {
      setLoading(true)
      const result = await deleteUser(id)
      if (result.success) {
        setMessage('User berhasil dihapus')
        await loadUsers()
      } else {
        setMessage(result.message)
      }
      setLoading(false)
    }
  }

  const handleResetPassword = async (id) => {
    if (confirm('Reset password user ini ke default?')) {
      setLoading(true)
      const result = await resetUserPassword(id)
      setMessage(result.message)
      setLoading(false)
    }
  }

  const handleAddUser = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    const formData = new FormData(e.target)
    const result = await registerUser(formData)
    
    if (result.success) {
      setMessage(result.message)
      setShowAddForm(false)
      await loadUsers()
    } else {
      setMessage(result.message)
    }
    setLoading(false)
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-600 mb-6">Dashboard Admin</h1>
      
      {/* Info Password Default */}
      <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-4">
        <strong>Info Login:</strong> Semua user baru memiliki password default: <strong>Murid: sekolah123 , Guru: smkbisa</strong>
      </div>
      
      {message && (
        <div 
          className={`mb-4 p-3 rounded ${
            message.includes('berhasil') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}
          dangerouslySetInnerHTML={{ __html: message }}
        />
      )}

      <div className="mb-6">
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          {showAddForm ? 'Batal' : 'Tambah User'}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddUser} className="mb-6 p-4 border rounded">
          <h3 className="text-lg font-semibold mb-3 text-gray-600">Tambah User Baru</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
            <input
              type="text"
              name="nomor_induk"
              placeholder="Nomor Induk"
              required
              className="border p-2 rounded text-black placeholder:text-black"
            />
            <input
              type="text"
              name="nama"
              placeholder="Nama Lengkap"
              required
              className="border p-2 rounded text-black placeholder:text-black"
            />
            <select name="role" required className="border p-2 rounded text-black placeholder:text-black">
              <option value="">Pilih Role</option>
              <option value="guru">Guru</option>
              <option value="murid">Murid</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50"
          >
            {loading ? 'Memproses...' : 'Tambah User'}
          </button>
        </form>
      )}

      <div className="bg-white shadow-md rounded">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gray-200">
              <th className="py-2 px-4 border text-gray-600">No</th>
              <th className="py-2 px-4 border text-gray-600">Nomor Induk</th>
              <th className="py-2 px-4 border text-gray-600">Nama</th>
              <th className="py-2 px-4 border text-gray-600">Role</th>
              <th className="py-2 px-4 border text-gray-600">Status</th>
              <th className="py-2 px-4 border text-gray-600">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="py-2 px-4 border text-gray-600">{index + 1}</td>
                <td className="py-2 px-4 border text-gray-600">{user.nomor_induk}</td>
                <td className="py-2 px-4 border text-gray-600">{user.nama}</td>
                <td className="py-2 px-4 border text-gray-600">{user.role}</td>
                <td className="py-2 px-4 border text-gray-600">
                  <span className={`px-2 py-1 rounded text-xs ${
                    user.status === 'approved' ? 'bg-green-100 text-green-800' :
                    user.status === 'rejected' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {user.status}
                  </span>
                </td>
                <td className="py-2 px-4 border">
                  {user.status === 'pending' && user.role !== 'admin' && (
                    <>
                      <button
                        onClick={() => handleApprove(user.id)}
                        disabled={loading}
                        className="bg-green-500 text-white px-2 py-1 rounded text-sm mr-1 hover:bg-green-600 disabled:opacity-50"
                      >
                        Setujui
                      </button>
                      <button
                        onClick={() => handleReject(user.id)}
                        disabled={loading}
                        className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600 disabled:opacity-50"
                      >
                        Tolak
                      </button>
                    </>
                  )}
                  {user.role !== 'admin' && (
                    <button
                      onClick={() => handleResetPassword(user.id)}
                      disabled={loading}
                      className="bg-blue-500 text-white px-2 py-1 rounded text-sm mr-1 hover:bg-blue-600 disabled:opacity-50"
                    >
                      Reset Password
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(user.id)}
                    disabled={loading}
                    className="bg-gray-500 text-white px-2 py-1 rounded text-sm hover:bg-gray-600 disabled:opacity-50"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}