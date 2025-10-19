import { useState, useEffect } from 'react'
import Link from 'next/link'
import axios from 'axios'

interface Competition {
  id: string
  title: string
  description: string
  tags: string[]
  capacity: number
  regDeadline: string
  organizer: {
    id: string
    name: string
    email: string
  }
  _count: {
    registrations: number
  }
}

export default function Home() {
  const [competitions, setCompetitions] = useState<Competition[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchCompetitions()
  }, [])

  const fetchCompetitions = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/competitions`)
      setCompetitions(response.data)
    } catch (err) {
      setError('Failed to fetch competitions')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div>Loading...</div>
  if (error) return <div className="error">{error}</div>

  return (
    <div>
      <header className="header">
        <div className="container">
          <nav className="nav">
            <h1>Mini Compete</h1>
            <div className="nav-links">
              <Link href="/auth/login">Login</Link>
              <Link href="/auth/signup">Sign Up</Link>
            </div>
          </nav>
        </div>
      </header>

      <main className="main">
        <div className="container">
          <h2>Available Competitions</h2>
          
          {competitions.length === 0 ? (
            <p>No competitions available at the moment.</p>
          ) : (
            <div className="grid">
              {competitions.map((competition) => (
                <div key={competition.id} className="card">
                  <h3>{competition.title}</h3>
                  <p>{competition.description}</p>
                  <p><strong>Organizer:</strong> {competition.organizer.name}</p>
                  <p><strong>Capacity:</strong> {competition._count.registrations}/{competition.capacity}</p>
                  <p><strong>Registration Deadline:</strong> {new Date(competition.regDeadline).toLocaleDateString()}</p>
                  {competition.tags && competition.tags.length > 0 && (
                    <p><strong>Tags:</strong> {competition.tags.join(', ')}</p>
                  )}
                  <Link href={`/competitions/${competition.id}`}>
                    <button className="btn btn-primary">View Details</button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}