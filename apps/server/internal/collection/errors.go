package collection

import "errors"

var (
	// ErrCollectionNotFound is returned when a collection does not exist.
	ErrCollectionNotFound = errors.New("collection not found")

	// ErrTemplateNotFound is returned when a collection template does not exist.
	ErrTemplateNotFound = errors.New("collection template not found")

	// ErrAnimeNotInLibrary is returned when trying to add an anime that isn't
	// in the user's library (not liked, watched, or watchlisted).
	ErrAnimeNotInLibrary = errors.New("anime not in user's library")

	// ErrCollectionFull is returned when trying to add more items than the
	// collection's max_size allows.
	ErrCollectionFull = errors.New("collection is full")

	// ErrDuplicateKey is returned when trying to create a custom collection
	// with a key that already exists for the user.
	ErrDuplicateKey = errors.New("collection with this key already exists")

	// ErrInvalidKey is returned when the collection key is empty.
	ErrInvalidKey = errors.New("collection key cannot be empty")

	// ErrKeyTooLong is returned when the collection key exceeds 50 characters.
	ErrKeyTooLong = errors.New("collection key cannot exceed 50 characters")

	// ErrInvalidName is returned when the collection name is empty.
	ErrInvalidName = errors.New("collection name cannot be empty")

	// ErrNameTooLong is returned when the collection name exceeds 100 characters.
	ErrNameTooLong = errors.New("collection name cannot exceed 100 characters")

	// ErrInvalidMaxSize is returned when max_size is <= 0 or > 100.
	ErrInvalidMaxSize = errors.New("max_size must be between 1 and 100")

	// ErrInvalidOrdering is returned when ordering is not 'ranked' or 'unranked'.
	ErrInvalidOrdering = errors.New("ordering must be 'ranked' or 'unranked'")
)
