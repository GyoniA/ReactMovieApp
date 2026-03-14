import { gql } from '@apollo/client'
import { client } from './client'
import type { Movie, SearchMoviesResponse, WikipediaResponse, Cast } from '../types/movie'

const SEARCH_MOVIES_QUERY = gql`
  query SearchMovies($query: String!) {
    searchMovies(query: $query) {
      id
      name
      overview
      releaseDate
      cast {
        id
        person {
          name
        }
        role {
          ... on Cast {
            character
          }
        }
      }
    }
  }
`

export const searchMovies = async (query: string): Promise<Movie[]> => {
  const { data } = await client.query<SearchMoviesResponse>({
    query: SEARCH_MOVIES_QUERY,
    variables: { query },
  })
  return data?.searchMovies ?? []
}

export const fetchWikipediaSummary = async (title: string): Promise<string> => {
  const encodedTitle = encodeURIComponent(title)
  const response = await fetch(`https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=extracts&exintro=1&explaintext=1&titles=${encodedTitle}`)
  const data: WikipediaResponse = await response.json()

  const pages = data.query.pages
  const pageId = Object.keys(pages)[0]

  if (pageId === '-1') {
    return ""
  }

  return pages[pageId].extract
}

export interface MovieDetails {
  id: string
  name: string
  overview: string
  releaseDate: string
  cast: Cast[]
}

export const getMovieDetails = async (movieId: string): Promise<MovieDetails> => {
  const searchQuery = await searchMovies(movieId)
  if (!searchQuery.length) {
    throw new Error(`Movie "${movieId}" not found`)
  }
  return searchQuery[0]
}