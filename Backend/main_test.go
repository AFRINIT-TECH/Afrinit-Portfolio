package main

import (
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"portfolio-Backend/auth"
	"portfolio-Backend/config"

	"github.com/gofiber/fiber/v2"
)

func TestRegisterFrontendWithoutStaticDir(t *testing.T) {
	app := fiber.New()
	registerFrontend(app, "")

	resp, err := app.Test(httptest.NewRequest(http.MethodGet, "/", nil))
	if err != nil {
		t.Fatalf("GET / failed: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		t.Fatalf("expected status 200, got %d", resp.StatusCode)
	}
	body, err := io.ReadAll(resp.Body)
	if err != nil {
		t.Fatalf("read body failed: %v", err)
	}
	if string(body) != "Portfolio backend is running!" {
		t.Fatalf("unexpected body %q", string(body))
	}
}

func TestRegisterFrontendServesStaticAndSPAFallback(t *testing.T) {
	dir := t.TempDir()
	assetsDir := filepath.Join(dir, "assets")
	if err := os.MkdirAll(assetsDir, 0o755); err != nil {
		t.Fatalf("mkdir assets failed: %v", err)
	}
	if err := os.WriteFile(filepath.Join(dir, "index.html"), []byte("<html>spa</html>"), 0o644); err != nil {
		t.Fatalf("write index.html failed: %v", err)
	}
	if err := os.WriteFile(filepath.Join(assetsDir, "app.js"), []byte("console.log('ok');"), 0o644); err != nil {
		t.Fatalf("write app.js failed: %v", err)
	}

	app := fiber.New()
	app.Get("/health", func(c *fiber.Ctx) error {
		return c.SendString("ok")
	})
	registerFrontend(app, dir)

	cases := []struct {
		path       string
		wantStatus int
		wantBody   string
	}{
		{path: "/health", wantStatus: http.StatusOK, wantBody: "ok"},
		{path: "/", wantStatus: http.StatusOK, wantBody: "<html>spa</html>"},
		{path: "/assets/app.js", wantStatus: http.StatusOK, wantBody: "console.log('ok');"},
		{path: "/admin", wantStatus: http.StatusOK, wantBody: "<html>spa</html>"},
		{path: "/api", wantStatus: http.StatusNotFound},
		{path: "/api/unknown", wantStatus: http.StatusNotFound},
	}

	for _, tc := range cases {
		resp, err := app.Test(httptest.NewRequest(http.MethodGet, tc.path, nil))
		if err != nil {
			t.Fatalf("GET %s failed: %v", tc.path, err)
		}
		body, err := io.ReadAll(resp.Body)
		resp.Body.Close()
		if err != nil {
			t.Fatalf("read body for %s failed: %v", tc.path, err)
		}
		if resp.StatusCode != tc.wantStatus {
			t.Errorf("GET %s: expected status %d, got %d (body=%q)", tc.path, tc.wantStatus, resp.StatusCode, string(body))
		}
		if tc.wantBody != "" && string(body) != tc.wantBody {
			t.Errorf("GET %s: expected body %q, got %q", tc.path, tc.wantBody, string(body))
		}
	}
}

func TestNewAppDegradedModeWithoutDatabase(t *testing.T) {
	app := newApp(&config.Config{
		FrontendOrigin:        "http://localhost:5173",
		SessionCookieSameSite: "Lax",
	}, nil)

	t.Run("GET / returns 200", func(t *testing.T) {
		resp, err := app.Test(httptest.NewRequest(http.MethodGet, "/", nil))
		if err != nil {
			t.Fatalf("GET / failed: %v", err)
		}
		defer resp.Body.Close()
		if resp.StatusCode != http.StatusOK {
			t.Fatalf("expected status 200, got %d", resp.StatusCode)
		}
	})

	t.Run("GET /health returns 503 degraded", func(t *testing.T) {
		resp, err := app.Test(httptest.NewRequest(http.MethodGet, "/health", nil))
		if err != nil {
			t.Fatalf("GET /health failed: %v", err)
		}
		defer resp.Body.Close()
		body, err := io.ReadAll(resp.Body)
		if err != nil {
			t.Fatalf("read /health body failed: %v", err)
		}
		if resp.StatusCode != http.StatusServiceUnavailable {
			t.Fatalf("expected status 503, got %d", resp.StatusCode)
		}
		want := `{"database":"disconnected","status":"degraded"}`
		if strings.TrimSpace(string(body)) != want {
			t.Fatalf("expected body %s, got %s", want, string(body))
		}
	})

	t.Run("POST /api/auth/login returns 503", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodPost, "/api/auth/login", strings.NewReader(`{"username":"admin","password":"secret"}`))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set(auth.SessionCookieConsentHeader, "accepted")
		resp, err := app.Test(req)
		if err != nil {
			t.Fatalf("POST /api/auth/login failed: %v", err)
		}
		defer resp.Body.Close()
		if resp.StatusCode != http.StatusServiceUnavailable {
			t.Fatalf("expected status 503, got %d", resp.StatusCode)
		}
	})

	t.Run("GET /api/admin/dashboard returns 503", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/api/admin/dashboard", nil)
		req.Header.Set(auth.SessionCookieConsentHeader, "accepted")
		req.AddCookie(&http.Cookie{Name: auth.SessionCookieName, Value: "session-token"})
		resp, err := app.Test(req)
		if err != nil {
			t.Fatalf("GET /api/admin/dashboard failed: %v", err)
		}
		defer resp.Body.Close()
		if resp.StatusCode != http.StatusServiceUnavailable {
			t.Fatalf("expected status 503, got %d", resp.StatusCode)
		}
	})
}
