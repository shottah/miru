package anilist

// searchQuery is the GraphQL query for searching anime with filters.
// Uses AniList's Page type for pagination and media query with ANIME type filter.
const searchQuery = `
query ($search: String, $genre: String, $year: Int, $season: MediaSeason, $status: MediaStatus, $page: Int, $perPage: Int) {
  Page(page: $page, perPage: $perPage) {
    pageInfo {
      total
      currentPage
      lastPage
      hasNextPage
    }
    media(search: $search, genre: $genre, seasonYear: $year, season: $season, status: $status, type: ANIME, sort: POPULARITY_DESC) {
      id
      title {
        romaji
        english
        native
      }
      description
      format
      status
      episodes
      season
      seasonYear
      averageScore
      genres
      coverImage {
        extraLarge
        large
        medium
        color
      }
      bannerImage
    }
  }
}
`

// getByIDQuery is the GraphQL query for fetching a single anime by its AniList ID.
const getByIDQuery = `
query ($id: Int) {
  Media(id: $id, type: ANIME) {
    id
    title {
      romaji
      english
      native
    }
    description
    format
    status
    episodes
    season
    seasonYear
    averageScore
    genres
    coverImage {
      extraLarge
      large
      medium
      color
    }
    bannerImage
  }
}
`

// genresQuery fetches all available genres from AniList.
// This is used to populate filter options.
const genresQuery = `
query {
  GenreCollection
}
`

// genresResponse represents the response from the genres query.
type genresResponse struct {
	Data struct {
		GenreCollection []string `json:"GenreCollection"`
	} `json:"data"`
	Errors []graphQLError `json:"errors,omitempty"`
}
