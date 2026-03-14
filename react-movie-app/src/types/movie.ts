export interface Cast {
  id: string
  person: {
    name: string
  }
  role: {
    __typename: string
    character?: string
  }
}

export interface Movie {
  id: string
  name: string
  overview: string
  releaseDate: string
  cast: Cast[]
}

export interface SearchMoviesResponse {
  searchMovies: Movie[]
}

export interface WikipediaResponse {
  query: {
    pages: {
      [pageId: string]: {
        extract: string
        title: string
      }
    }
  }
}