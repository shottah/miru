// Package anilist provides integration with the AniList GraphQL API for anime data.
package anilist

// MediaStatus represents the release status of an anime.
type MediaStatus string

const (
	MediaStatusFinished       MediaStatus = "FINISHED"
	MediaStatusReleasing      MediaStatus = "RELEASING"
	MediaStatusNotYetReleased MediaStatus = "NOT_YET_RELEASED"
	MediaStatusCancelled      MediaStatus = "CANCELLED"
	MediaStatusHiatus         MediaStatus = "HIATUS"
)

// AllMediaStatuses returns all valid media status values.
func AllMediaStatuses() []MediaStatus {
	return []MediaStatus{
		MediaStatusFinished,
		MediaStatusReleasing,
		MediaStatusNotYetReleased,
		MediaStatusCancelled,
		MediaStatusHiatus,
	}
}

// MediaSeason represents the anime season.
type MediaSeason string

const (
	MediaSeasonWinter MediaSeason = "WINTER"
	MediaSeasonSpring MediaSeason = "SPRING"
	MediaSeasonSummer MediaSeason = "SUMMER"
	MediaSeasonFall   MediaSeason = "FALL"
)

// AllMediaSeasons returns all valid media season values.
func AllMediaSeasons() []MediaSeason {
	return []MediaSeason{
		MediaSeasonWinter,
		MediaSeasonSpring,
		MediaSeasonSummer,
		MediaSeasonFall,
	}
}

// MediaFormat represents the format/type of the anime.
type MediaFormat string

const (
	MediaFormatTV      MediaFormat = "TV"
	MediaFormatTVShort MediaFormat = "TV_SHORT"
	MediaFormatMovie   MediaFormat = "MOVIE"
	MediaFormatSpecial MediaFormat = "SPECIAL"
	MediaFormatOVA     MediaFormat = "OVA"
	MediaFormatONA     MediaFormat = "ONA"
	MediaFormatMusic   MediaFormat = "MUSIC"
)

// MediaTitle contains localized title variants for an anime.
type MediaTitle struct {
	Romaji  *string `json:"romaji,omitempty"`
	English *string `json:"english,omitempty"`
	Native  *string `json:"native,omitempty"`
}

// MediaCoverImage contains cover image URLs in various sizes.
type MediaCoverImage struct {
	ExtraLarge *string `json:"extraLarge,omitempty"`
	Large      *string `json:"large,omitempty"`
	Medium     *string `json:"medium,omitempty"`
	Color      *string `json:"color,omitempty"`
}

// AnimeMedia represents an anime entry from AniList.
type AnimeMedia struct {
	ID           int              `json:"id"`
	Title        MediaTitle       `json:"title"`
	Description  *string          `json:"description,omitempty"`
	Format       *MediaFormat     `json:"format,omitempty"`
	Status       *MediaStatus     `json:"status,omitempty"`
	Episodes     *int             `json:"episodes,omitempty"`
	Season       *MediaSeason     `json:"season,omitempty"`
	SeasonYear   *int             `json:"seasonYear,omitempty"`
	AverageScore *int             `json:"averageScore,omitempty"`
	Genres       []string         `json:"genres,omitempty"`
	CoverImage   *MediaCoverImage `json:"coverImage,omitempty"`
	BannerImage  *string          `json:"bannerImage,omitempty"`
}

// PageInfo contains pagination information from AniList.
type PageInfo struct {
	Total       int  `json:"total"`
	CurrentPage int  `json:"currentPage"`
	LastPage    int  `json:"lastPage"`
	HasNextPage bool `json:"hasNextPage"`
}

// AnimeSearchParams defines parameters for searching anime.
type AnimeSearchParams struct {
	Query   *string      `json:"query,omitempty"`
	Genre   *string      `json:"genre,omitempty"`
	Year    *int         `json:"year,omitempty"`
	Season  *MediaSeason `json:"season,omitempty"`
	Status  *MediaStatus `json:"status,omitempty"`
	Page    int          `json:"page"`
	PerPage int          `json:"perPage"`
}

// DefaultSearchParams returns search params with sensible defaults.
func DefaultSearchParams() AnimeSearchParams {
	return AnimeSearchParams{
		Page:    1,
		PerPage: 20,
	}
}

// AnimeSearchResponse represents the paginated search results.
type AnimeSearchResponse struct {
	Media    []AnimeMedia `json:"media"`
	PageInfo PageInfo     `json:"pageInfo"`
}

// AnimeFilterOptions contains available filter values for the UI.
type AnimeFilterOptions struct {
	Genres   []string      `json:"genres"`
	Years    []int         `json:"years"`
	Seasons  []MediaSeason `json:"seasons"`
	Statuses []MediaStatus `json:"statuses"`
}

// graphQLRequest represents the request body for AniList GraphQL API.
type graphQLRequest struct {
	Query     string                 `json:"query"`
	Variables map[string]interface{} `json:"variables,omitempty"`
}

// graphQLResponse represents the response from AniList GraphQL API.
type graphQLResponse struct {
	Data   *graphQLData   `json:"data,omitempty"`
	Errors []graphQLError `json:"errors,omitempty"`
}

// graphQLData contains the data payload from AniList.
type graphQLData struct {
	Page  *pageData   `json:"Page,omitempty"`
	Media *AnimeMedia `json:"Media,omitempty"`
}

// pageData contains paginated results from AniList.
type pageData struct {
	PageInfo PageInfo     `json:"pageInfo"`
	Media    []AnimeMedia `json:"media"`
}

// graphQLError represents an error from the AniList GraphQL API.
type graphQLError struct {
	Message   string `json:"message"`
	Status    int    `json:"status,omitempty"`
	Locations []struct {
		Line   int `json:"line"`
		Column int `json:"column"`
	} `json:"locations,omitempty"`
}
