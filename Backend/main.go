package main

import (
	"database/sql"
	"log"
	"path/filepath"
	"strings"

	"portfolio-Backend/auth"
	"portfolio-Backend/config"
	"portfolio-Backend/db"
	"portfolio-Backend/routes"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Failed to load configuration: %v", err)
	}

	database, err := db.Connect(cfg)
	if err != nil {
		log.Printf("WARNING: Database unavailable at startup (%v). Starting in degraded mode; database-backed endpoints will return 503.", err)
		database = nil
	} else {
		if err := db.RunInitialMigration(database); err != nil {
			log.Printf("WARNING: Failed to run database migrations (%v). Starting in degraded mode; database-backed endpoints will return 503.", err)
			_ = database.Close()
			database = nil
		} else {
			defer database.Close()
		}
	}

	app := newApp(cfg, database)

	log.Printf("Starting server on port %s...", cfg.AppPort)
	if err := app.Listen(":" + cfg.AppPort); err != nil {
		log.Fatalf("Backend server stopped: %v", err)
	}
}

// newApp builds and configures the Fiber application with optional database connectivity.
func newApp(cfg *config.Config, database *sql.DB) *fiber.App {
	app := fiber.New()
	app.Use(cors.New(cors.Config{
		AllowOrigins:     cfg.FrontendOrigin,
		AllowMethods:     "GET,POST,PUT,DELETE,OPTIONS",
		AllowHeaders:     "Origin,Content-Type,Accept,X-Session-Cookie-Consent",
		AllowCredentials: true,
	}))

	app.Get("/health", func(c *fiber.Ctx) error {
		if database == nil {
			return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{
				"database": "disconnected",
				"status":   "degraded",
			})
		}
		if err := database.PingContext(c.UserContext()); err != nil {
			return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{
				"database": "disconnected",
				"status":   "unhealthy",
			})
		}
		return c.JSON(fiber.Map{
			"database": "connected",
			"status":   "healthy",
		})
	})

	sessions := auth.SQLStore{DB: database}
	routes.AuthRoutes(app, sessions, sessions, cfg.SessionCookieSecure, cfg.SessionCookieSameSite)
	routes.AdminRoutes(app, sessions, cfg.SessionCookieSecure, cfg.SessionCookieSameSite)
	registerFrontend(app, cfg.StaticDir)
	return app
}

// registerFrontend serves built SPA assets when staticDir is configured, or falls back to a plain root status response.
func registerFrontend(app *fiber.App, staticDir string) {
	if staticDir == "" {
		app.Get("/", func(c *fiber.Ctx) error {
			return c.SendString("Portfolio backend is running!")
		})
		return
	}

	app.Static("/", staticDir)
	indexFile := filepath.Join(staticDir, "index.html")
	app.Get("/*", func(c *fiber.Ctx) error {
		path := c.Path()
		if path == "/api" || strings.HasPrefix(path, "/api/") {
			return fiber.ErrNotFound
		}
		return c.SendFile(indexFile)
	})
}
