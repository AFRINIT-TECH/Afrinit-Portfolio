package main

import (
	"compress/gzip"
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

func TestSEORoutesRobotsSitemapRedirectsAndHeaders(t *testing.T) {
	dir := t.TempDir()
	assetsDir := filepath.Join(dir, "assets")
	if err := os.MkdirAll(assetsDir, 0o755); err != nil {
		t.Fatalf("mkdir assets failed: %v", err)
	}
	indexTemplate := `<!doctype html><html><head><!-- SEO_HEAD_START --><title>Placeholder</title><!-- SEO_HEAD_END --></head><body><div id="root"></div></body></html>`
	if err := os.WriteFile(filepath.Join(dir, "index.html"), []byte(indexTemplate), 0o644); err != nil {
		t.Fatalf("write index.html failed: %v", err)
	}
	if err := os.WriteFile(filepath.Join(assetsDir, "app.js"), []byte("console.log('azzmar');"), 0o644); err != nil {
		t.Fatalf("write app.js failed: %v", err)
	}
	const googleVerifyBody = "google-site-verification: google1db3574b1fbcfe5e.html"
	if err := os.WriteFile(filepath.Join(dir, "google1db3574b1fbcfe5e.html"), []byte(googleVerifyBody), 0o644); err != nil {
		t.Fatalf("write google verification file failed: %v", err)
	}

	app := newApp(&config.Config{
		StaticDir:              dir,
		PublicURL:              "https://azzmar.example.com",
		FrontendOrigin:         "https://azzmar.example.com",
		SessionCookieSameSite:  "Lax",
		GoogleSiteVerification: "verify-token-123",
	}, nil)

	t.Run("GET /google1db3574b1fbcfe5e.html serves exact verification file instead of index.html", func(t *testing.T) {
		resp, err := app.Test(httptest.NewRequest(http.MethodGet, "/google1db3574b1fbcfe5e.html", nil))
		if err != nil {
			t.Fatalf("GET /google1db3574b1fbcfe5e.html failed: %v", err)
		}
		defer resp.Body.Close()
		body, _ := io.ReadAll(resp.Body)
		if resp.StatusCode != http.StatusOK {
			t.Fatalf("expected 200, got %d", resp.StatusCode)
		}
		if string(body) != googleVerifyBody {
			t.Fatalf("expected %q, got %q", googleVerifyBody, string(body))
		}
	})

	t.Run("GET /robots.txt returns 200 text/plain with HTTPS sitemap", func(t *testing.T) {
		resp, err := app.Test(httptest.NewRequest(http.MethodGet, "/robots.txt", nil))
		if err != nil {
			t.Fatalf("GET /robots.txt failed: %v", err)
		}
		defer resp.Body.Close()
		body, _ := io.ReadAll(resp.Body)
		if resp.StatusCode != http.StatusOK {
			t.Fatalf("expected 200, got %d", resp.StatusCode)
		}
		if !strings.Contains(resp.Header.Get("Content-Type"), "text/plain") {
			t.Fatalf("unexpected Content-Type %q", resp.Header.Get("Content-Type"))
		}
		text := string(body)
		if !strings.Contains(text, "Disallow: /admin") || !strings.Contains(text, "Sitemap: https://azzmar.example.com/sitemap.xml") {
			t.Fatalf("unexpected robots.txt body: %s", text)
		}
	})

	t.Run("GET /sitemap.xml returns 200 application/xml with 17 canonical URLs and no /admin", func(t *testing.T) {
		resp, err := app.Test(httptest.NewRequest(http.MethodGet, "/sitemap.xml", nil))
		if err != nil {
			t.Fatalf("GET /sitemap.xml failed: %v", err)
		}
		defer resp.Body.Close()
		body, _ := io.ReadAll(resp.Body)
		if resp.StatusCode != http.StatusOK {
			t.Fatalf("expected 200, got %d", resp.StatusCode)
		}
		if !strings.Contains(resp.Header.Get("Content-Type"), "application/xml") {
			t.Fatalf("unexpected Content-Type %q", resp.Header.Get("Content-Type"))
		}
		xmlText := string(body)
		if strings.Count(xmlText, "<url>") != 17 {
			t.Fatalf("expected 17 <url> entries, got %d", strings.Count(xmlText, "<url>"))
		}
		if strings.Contains(xmlText, "/admin") {
			t.Fatalf("sitemap.xml must not include /admin")
		}
		if !strings.Contains(xmlText, "https://azzmar.example.com/services/custom-software-development") {
			t.Fatalf("sitemap.xml missing service URL")
		}
	})

	t.Run("301 redirects for legacy aliases and trailing slashes", func(t *testing.T) {
		redirects := []struct {
			from string
			to   string
		}{
			{from: "/people", to: "/team"},
			{from: "/get-a-quote", to: "/quote"},
			{from: "/services", to: "/solutions"},
			{from: "/about/", to: "/about"},
		}
		for _, tc := range redirects {
			resp, err := app.Test(httptest.NewRequest(http.MethodGet, tc.from, nil))
			if err != nil {
				t.Fatalf("GET %s failed: %v", tc.from, err)
			}
			resp.Body.Close()
			if resp.StatusCode != http.StatusMovedPermanently {
				t.Errorf("GET %s: expected 301, got %d", tc.from, resp.StatusCode)
			}
			if loc := resp.Header.Get("Location"); loc != tc.to {
				t.Errorf("GET %s: expected Location %q, got %q", tc.from, tc.to, loc)
			}
		}
	})

	t.Run("GET / and service route inject route-specific SEO head and JSON-LD", func(t *testing.T) {
		resp, err := app.Test(httptest.NewRequest(http.MethodGet, "/", nil))
		if err != nil {
			t.Fatalf("GET / failed: %v", err)
		}
		body, _ := io.ReadAll(resp.Body)
		resp.Body.Close()
		homeHTML := string(body)
		if resp.StatusCode != http.StatusOK {
			t.Fatalf("GET /: expected 200, got %d", resp.StatusCode)
		}
		if !strings.Contains(homeHTML, "<title>Software Development Company in Kisumu, Kenya | AZZMAR</title>") {
			t.Fatalf("GET /: missing homepage title")
		}
		if !strings.Contains(homeHTML, `<link rel="canonical" href="https://azzmar.example.com/" />`) {
			t.Fatalf("GET /: missing canonical URL")
		}
		if !strings.Contains(homeHTML, `<meta name="google-site-verification" content="verify-token-123" />`) {
			t.Fatalf("GET /: missing google-site-verification meta tag")
		}
		if !strings.Contains(homeHTML, `"@type":"ProfessionalService"`) {
			t.Fatalf("GET /: missing ProfessionalService JSON-LD")
		}

		svcResp, err := app.Test(httptest.NewRequest(http.MethodGet, "/services/custom-software-development", nil))
		if err != nil {
			t.Fatalf("GET service page failed: %v", err)
		}
		svcBody, _ := io.ReadAll(svcResp.Body)
		svcResp.Body.Close()
		svcHTML := string(svcBody)
		if svcResp.StatusCode != http.StatusOK {
			t.Fatalf("GET service page: expected 200, got %d", svcResp.StatusCode)
		}
		if !strings.Contains(svcHTML, `<link rel="canonical" href="https://azzmar.example.com/services/custom-software-development" />`) {
			t.Fatalf("service page missing canonical URL")
		}
		if !strings.Contains(svcHTML, `"@type":"Service"`) {
			t.Fatalf("service page missing Service JSON-LD")
		}
	})

	t.Run("GET /admin returns 200 with noindex, nofollow", func(t *testing.T) {
		resp, err := app.Test(httptest.NewRequest(http.MethodGet, "/admin", nil))
		if err != nil {
			t.Fatalf("GET /admin failed: %v", err)
		}
		body, _ := io.ReadAll(resp.Body)
		resp.Body.Close()
		if resp.StatusCode != http.StatusOK {
			t.Fatalf("expected 200, got %d", resp.StatusCode)
		}
		if xRobots := resp.Header.Get("X-Robots-Tag"); xRobots != "noindex, nofollow" {
			t.Fatalf("expected X-Robots-Tag noindex, nofollow, got %q", xRobots)
		}
		if !strings.Contains(string(body), `<meta name="robots" content="noindex, nofollow" />`) {
			t.Fatalf("missing noindex, nofollow meta tag on /admin")
		}
	})

	t.Run("GET /nonexistent-route returns 404 with noindex, follow", func(t *testing.T) {
		resp, err := app.Test(httptest.NewRequest(http.MethodGet, "/nonexistent-route", nil))
		if err != nil {
			t.Fatalf("GET /nonexistent-route failed: %v", err)
		}
		body, _ := io.ReadAll(resp.Body)
		resp.Body.Close()
		if resp.StatusCode != http.StatusNotFound {
			t.Fatalf("expected 404, got %d", resp.StatusCode)
		}
		if xRobots := resp.Header.Get("X-Robots-Tag"); xRobots != "noindex, follow" {
			t.Fatalf("expected X-Robots-Tag noindex, follow, got %q", xRobots)
		}
		if strings.Contains(string(body), `rel="canonical"`) {
			t.Fatalf("404 response must not contain canonical link")
		}
	})

	t.Run("Static asset cache-control and gzip compression", func(t *testing.T) {
		assetResp, err := app.Test(httptest.NewRequest(http.MethodGet, "/assets/app.js", nil))
		if err != nil {
			t.Fatalf("GET /assets/app.js failed: %v", err)
		}
		assetResp.Body.Close()
		if cc := assetResp.Header.Get("Cache-Control"); cc != "public, max-age=31536000, immutable" {
			t.Fatalf("unexpected Cache-Control %q", cc)
		}

		req := httptest.NewRequest(http.MethodGet, "/sitemap.xml", nil)
		req.Header.Set("Accept-Encoding", "gzip")
		gzResp, err := app.Test(req)
		if err != nil {
			t.Fatalf("GET /sitemap.xml gzip failed: %v", err)
		}
		defer gzResp.Body.Close()
		if gzResp.Header.Get("Content-Encoding") != "gzip" {
			t.Fatalf("expected Content-Encoding gzip, got %q", gzResp.Header.Get("Content-Encoding"))
		}
		zr, err := gzip.NewReader(gzResp.Body)
		if err != nil {
			t.Fatalf("gzip reader failed: %v", err)
		}
		defer zr.Close()
		unzipped, err := io.ReadAll(zr)
		if err != nil {
			t.Fatalf("read gzipped body failed: %v", err)
		}
		if !strings.Contains(string(unzipped), "<urlset") {
			t.Fatalf("expected unzipped sitemap XML")
		}
	})
}
