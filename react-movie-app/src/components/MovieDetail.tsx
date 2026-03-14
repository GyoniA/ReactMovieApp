import React, { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  useTheme,
} from '@mui/material'
import { fetchWikipediaSummary } from '../api/movieApi'
import type { Movie } from '../types/movie'

interface MovieDetailProps {
  movie: Movie
}

export const MovieDetail: React.FC<MovieDetailProps> = ({ movie }) => {
  const [wikipediaSummary, setWikipediaSummary] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const theme = useTheme()

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true)
      setError(null)

      try {
        const summary = await fetchWikipediaSummary(movie.name)
        setWikipediaSummary(summary)
      } catch (err) {
        setError('Failed to fetch Wikipedia summary. Please try again.')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchSummary()
  }, [movie.name])

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <Box sx={{ p: 3 }}>
      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          {movie.name}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" gutterBottom>
          {formatDate(movie.releaseDate)}
        </Typography>
        <Typography variant="body1" paragraph>
          {movie.overview}
        </Typography>

        {movie.cast.length > 0 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Cast
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {movie.cast.map((castMember) => (
                <Chip
                  key={castMember.id}
                  label={`${castMember.person.name} as ${castMember.role.character || 'Unknown'}`}
                  size="small"
                />
              ))}
            </Box>
          </Box>
        )}
      </Paper>

      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Wikipedia Summary
        </Typography>

        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {!loading && !error && (
          <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
            {wikipediaSummary || 'No Wikipedia summary available.'}
          </Typography>
        )}
      </Paper>
    </Box>
  )
}