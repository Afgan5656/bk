"use client"

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Layout from '@/components/Layout'
import AdminDashboard from '@/components/AdminDashboard'
import GuruDashboard from '@/components/GuruDashboard'
import MuridDashboard from '@/components/MuridDashboard'

export default function DashboardPage() {
  const params = useParams()
  const role = params.role
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      
      // Redirect jika role tidak sesuai
      if (parsedUser.role !== role) {
        window.location.href = `/dashboard/${parsedUser.role}`
      }
    } else {
      window.location.href = '/'
    }
    setLoading(false)
  }, [role])

  if (loading) {
    return (
      <Layout>
        <div className="container mx-auto p-6 text-center">
          <p>Memuat...</p>
        </div>
      </Layout>
    )
  }

  if (!user) {
    return null
  }

  const renderDashboard = () => {
    switch (role) {
      case 'admin':
        return <AdminDashboard />
      case 'guru':
        return <GuruDashboard userId={user.id} />
      case 'murid':
        return <MuridDashboard userId={user.id} />
      default:
        return <div>Role tidak dikenali</div>
    }
  }

  return (
    <Layout>
      {renderDashboard()}
    </Layout>
  )
}