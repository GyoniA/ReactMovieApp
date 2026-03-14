import React, { useState } from 'react'
import {
  Box,
  TextField,
  List,
  ListItemText,
  ListItemButton,
  CircularProgress,
  Typography,
  Paper,
  useTheme,
  Link,
} from '@mui/material'
import { searchMovies, fetchWikipediaSummary } from '../api/movieApi'
import type { Movie } from '../types/movie'

interface MovieDetails {
  title: string
  summary: string
  wikipediaUrl: string
}

export const MovieSearch: React.FC = () => {
  const [query, setQuery] = useState('')
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedMovieDetails, setSelectedMovieDetails] = useState<MovieDetails | null>(null)
  const theme = useTheme()

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    setError(null)
    setMovies([])

    try {
      const results = await searchMovies(query)
      setMovies(results)
    } catch (err) {
      setError('Failed to search movies. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleMovieClick = async (movie: Movie) => {
    setSelectedMovieDetails(null)

    try {
      // Use movie name as the Wikipedia search term
      const wikipediaSummary = await fetchWikipediaSummary(movie.name)
      const url = `https://en.wikipedia.org/wiki/${encodeURIComponent(movie.name)}`
      setSelectedMovieDetails({
        title: movie.name,
        summary: wikipediaSummary,
        wikipediaUrl: url,
      })
    } catch (err) {
      console.error('Failed to load Wikipedia summary:', err)
    }
  }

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
        <form onSubmit={handleSearch}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search for movies..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch(e)}
            InputProps={{
              endAdornment: loading ? (
                <CircularProgress size={24} />
              ) : null,
            }}
          />
        </form>
      </Paper>

      {error && (
        <Paper elevation={3} sx={{ p: 2, mb: 2, bgcolor: 'error.light' }}>
          <Typography color="error">{error}</Typography>
        </Paper>
      )}

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
          <CircularProgress />
        </Box>
      )}

      {!loading && movies.length > 0 && (
        <>
          {/* Movie Details Panel */}
          {selectedMovieDetails && (
            <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
              <Typography variant="h5" gutterBottom>
                {selectedMovieDetails.title}
              </Typography>
              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                {selectedMovieDetails.summary}
              </Typography>
              <Link
                href={selectedMovieDetails.wikipediaUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="body2"
                sx={{ mt: 1 }}
              >
                Read full Wikipedia article
              </Link>
            </Paper>
          )}

          {/* Search Results List */}
          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Search Results
            </Typography>
            <List>
              {movies.map((movie) => (
                <ListItemButton
                  key={movie.id}
                  sx={{
                    '&:hover': {
                      bgcolor: theme.palette.action.hover,
                    },
                  }}
                  onClick={() => handleMovieClick(movie)}
                >
                  <ListItemText
                    primary={movie.name}
                    secondary={`${formatDate(movie.releaseDate)} • ${movie.overview.substring(0, 100)}...`}
                  />
                </ListItemButton>
              ))}
            </List>
          </Paper>
        </>
      )}

      {!loading && movies.length === 0 && query && (
        <Paper elevation={3} sx={{ p: 2, textAlign: 'center' }}>
          <Typography>No movies found. Try a different search term.</Typography>
        </Paper>
      )}
    </Box>
  )
}