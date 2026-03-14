import React, { useState } from "react";
import {
  Box,
  TextField,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  ListItemButton,
  ListItemText,
  Link,
  Container,
} from "@mui/material";
import { searchMovies, fetchWikipediaSummary } from "./api/movieApi";
import type { Movie } from "./types/movie";
import "./App.css";

interface MovieDetails {
  title: string;
  summary: string;
  wikipediaUrl: string;
}

function App() {
  const [selectedMovieDetails, setSelectedMovieDetails] = useState<MovieDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleSearch = async (query: string) => {
    if (!query.trim()) return;

    setSearchQuery(query);
    setSearchLoading(true);
    setError(null);

    try {
      const results = await searchMovies(query);
      setSearchResults(results);
    } catch (err) {
      setError("Failed to search movies. Please try again.");
    } finally {
      setSearchLoading(false);
    }
  };

  const handleMovieSelect = async (movie: Movie) => {
    setLoading(true);
    setSelectedMovieDetails(null);
    setError(null);

    try {
      // Use movie name to look up Wikipedia and get summary
      const wikipediaSummary = await fetchWikipediaSummary(movie.name);
      if (!wikipediaSummary) {
        setSelectedMovieDetails({
          title: movie.name,
          summary: "No Wikipedia summary available.",
          wikipediaUrl: "",
        });
      } else {
        const url = `https://en.wikipedia.org/wiki/${encodeURIComponent(movie.name)}`;
        setSelectedMovieDetails({
          title: movie.name,
          summary: wikipediaSummary,
          wikipediaUrl: url,
        });
      }
    } catch (err) {
      console.error("Failed to load Wikipedia summary:", err);
      setSelectedMovieDetails({
        title: movie.name,
        summary: "No Wikipedia summary available.",
        wikipediaUrl: "",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="app-container">
      {/* Header */}
      <Paper elevation={0} className="header-paper">
        <Container maxWidth="lg">
          <Box className="header-box">
            <Typography variant="h5" component="h1" className="header-title">
              Movie Explorer
            </Typography>
          </Box>
        </Container>
      </Paper>

      {/* Main Content Container */}
      <Container maxWidth="lg" className="main-container">
        <Box component="main" className="content-box">
          
          {/* Search Bar Section */}
          <Paper elevation={3} className="search-section">
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Search for movies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch(searchQuery)}
              InputProps={{
                endAdornment: searchLoading ? (
                  <CircularProgress size={24} />
                ) : null,
              }}
            />

            {/* Error Alert */}
            {error && (
              <Alert severity="error" className="error-alert">
                {error}
              </Alert>
            )}
          </Paper>

          {/* Search Results List */}
          {!loading && searchResults.length > 0 && (
            <Paper elevation={3} className="search-section">
              <Typography variant="h6" gutterBottom>
                Search Results
              </Typography>
              <Box className="results-list">
                {searchResults.map((movie) => (
                  <ListItemButton
                    key={movie.id}
                    className="movie-item"
                    onClick={() => handleMovieSelect(movie)}
                  >
                    <ListItemText
                      primary={`${movie.name}`}
                      secondary={`${formatDate(movie.releaseDate)} • ${movie.overview.substring(0, 80)}...`}
                    />
                  </ListItemButton>
                ))}
              </Box>
            </Paper>
          )}

          {/* Loading Spinner for Search */}
          {!loading && searchLoading && (
            <Box className="loading-spinner">
              <CircularProgress size={60} />
            </Box>
          )}

          {/* Movie Details Section */}
          {selectedMovieDetails || loading ? (
            <Paper
              elevation={3}
              className={`details-paper ${!selectedMovieDetails ? 'details-paper-loading' : ''}`}
            >
              <Typography variant="h4" gutterBottom>
                {selectedMovieDetails?.title}
              </Typography>
              {selectedMovieDetails?.summary && (
                <Typography variant="body1" display="block">
                  {selectedMovieDetails.summary}
                </Typography>
              )}
              {loading && (
                <Box className="details-loading">
                  <CircularProgress size={40} />
                </Box>
              )}
              {!loading && selectedMovieDetails?.wikipediaUrl && (
                <Link
                  href={selectedMovieDetails.wikipediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="body2"
                  className="wikipedia-link"
                >
                  Read full Wikipedia article
                </Link>
              )}
            </Paper>
          ) : (
            <Paper elevation={0} className="empty-details-paper">
              <Typography variant="body2" color="text.secondary">
                Select a movie from the search results to view its details
              </Typography>
            </Paper>
          )}
        </Box>
      </Container>
    </Box>
  );
}

export default App;