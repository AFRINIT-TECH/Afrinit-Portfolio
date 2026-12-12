package auth

import (
	"context"
	"errors"
	"testing"
	"time"
)

func TestSQLStoreNilDBReturnsDatabaseUnavailable(t *testing.T) {
	store := SQLStore{DB: nil}
	ctx := context.Background()

	if _, err := store.AuthenticateAdmin(ctx, "admin", "secret"); !errors.Is(err, ErrDatabaseUnavailable) {
		t.Fatalf("AuthenticateAdmin: expected ErrDatabaseUnavailable, got %v", err)
	}
	if _, _, err := store.Create(ctx, "admin-1", time.Hour); !errors.Is(err, ErrDatabaseUnavailable) {
		t.Fatalf("Create: expected ErrDatabaseUnavailable, got %v", err)
	}
	if _, err := store.Validate(ctx, "session-token"); !errors.Is(err, ErrDatabaseUnavailable) {
		t.Fatalf("Validate: expected ErrDatabaseUnavailable, got %v", err)
	}
	if err := store.Revoke(ctx, "session-token"); !errors.Is(err, ErrDatabaseUnavailable) {
		t.Fatalf("Revoke: expected ErrDatabaseUnavailable, got %v", err)
	}
}
