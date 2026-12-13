package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"html"
	"net/http"
	"strings"
)

const defaultCanonicalOrigin = "https://afrinit-portfolio.fly.dev"

type seoRouteMeta struct {
	Path            string
	Title           string
	Description     string
	Robots          string
	OGImage         string
	OGImageAlt      string
	Breadcrumb      string
	ParentName      string
	ParentPath      string
	ServiceName     string
	IsLocalBusiness bool
	IsCatalog       bool
	IsFAQ           bool
	Status          int
	ChangeFreq      string
	Priority        string
}

var indexableOrder = []string{
	"/",
	"/solutions",
	"/services/website-design-development",
	"/services/custom-software-development",
	"/services/web-application-development",
	"/services/mobile-app-development",
	"/services/saas-development",
	"/services/ui-ux-design",
	"/services/it-consulting-support",
	"/projects",
	"/about",
	"/team",
	"/partners",
	"/impact",
	"/faq",
	"/quote",
	"/contact",
}

var routeMetadata = map[string]seoRouteMeta{
	"/": {
		Path:            "/",
		Title:           "Software Development Company in Kisumu, Kenya | AZZMAR",
		Description:     "Looking for reliable software developers in Kisumu, Kenya? We build custom software, professional websites, web applications and digital solutions that help businesses grow.",
		Robots:          "index, follow",
		OGImage:         "/logo.jpg",
		OGImageAlt:      "AZZMAR — Software Development Company in Kisumu, Kenya",
		IsLocalBusiness: true,
		Status:          http.StatusOK,
		ChangeFreq:      "weekly",
		Priority:        "1.0",
	},
	"/about": {
		Path:        "/about",
		Title:       "About AZZMAR | Software Developers in Kisumu & Nairobi, Kenya",
		Description: "Meet the five co-founders behind AZZMAR, a software development company in Kisumu and Nairobi, Kenya delivering custom software with 100% client IP ownership.",
		Robots:      "index, follow",
		OGImage:     "/logo.jpg",
		OGImageAlt:  "About AZZMAR Software Developers in Kisumu and Nairobi",
		Breadcrumb:  "About Us",
		Status:      http.StatusOK,
		ChangeFreq:  "monthly",
		Priority:    "0.8",
	},
	"/solutions": {
		Path:        "/solutions",
		Title:       "Software Development Services & Tech Solutions in Kisumu | AZZMAR",
		Description: "Explore AZZMAR's software development services in Kisumu and Kenya: website design, custom software, web apps, mobile apps, SaaS, UI/UX design, and IT consulting.",
		Robots:      "index, follow",
		OGImage:     "/logo.jpg",
		OGImageAlt:  "AZZMAR Software Development Services in Kisumu and Kenya",
		Breadcrumb:  "Services & Solutions",
		IsCatalog:   true,
		Status:      http.StatusOK,
		ChangeFreq:  "weekly",
		Priority:    "0.9",
	},
	"/services/website-design-development": {
		Path:        "/services/website-design-development",
		Title:       "Website Design & Development in Kisumu, Kenya | AZZMAR",
		Description: "Professional website design in Kisumu and business website development in Kenya. AZZMAR builds fast, responsive, SEO-ready websites that convert visitors into leads.",
		Robots:      "index, follow",
		OGImage:     "/projects/siwolo-law-advocates.jpg",
		OGImageAlt:  "Website Design and Development by AZZMAR in Kisumu, Kenya",
		Breadcrumb:  "Website Design and Development",
		ParentName:  "Services",
		ParentPath:  "/solutions",
		ServiceName: "Website Design and Development",
		Status:      http.StatusOK,
		ChangeFreq:  "monthly",
		Priority:    "0.9",
	},
	"/services/custom-software-development": {
		Path:        "/services/custom-software-development",
		Title:       "Custom Software Development in Kisumu & Kenya | AZZMAR",
		Description: "Reliable custom software development in Kenya by AZZMAR in Kisumu and Nairobi. We engineer business management software, automation tools, and backend APIs.",
		Robots:      "index, follow",
		OGImage:     "/projects/ledgermate.png",
		OGImageAlt:  "Custom Software Development by AZZMAR in Kenya",
		Breadcrumb:  "Custom Software Development",
		ParentName:  "Services",
		ParentPath:  "/solutions",
		ServiceName: "Custom Software Development",
		Status:      http.StatusOK,
		ChangeFreq:  "monthly",
		Priority:    "0.9",
	},
	"/services/web-application-development": {
		Path:        "/services/web-application-development",
		Title:       "Web Application Development in Kenya & Kisumu | AZZMAR",
		Description: "Custom web applications in Kenya built by AZZMAR software developers in Kisumu and Nairobi. Fast React frontends, Go and Node.js APIs, and PostgreSQL backends.",
		Robots:      "index, follow",
		OGImage:     "/projects/jengaops-cloud-logistics-platform.svg",
		OGImageAlt:  "Web Application Development by AZZMAR in Kenya",
		Breadcrumb:  "Web Application Development",
		ParentName:  "Services",
		ParentPath:  "/solutions",
		ServiceName: "Web Application Development",
		Status:      http.StatusOK,
		ChangeFreq:  "monthly",
		Priority:    "0.9",
	},
	"/services/mobile-app-development": {
		Path:        "/services/mobile-app-development",
		Title:       "Mobile App Development in Kenya & Kisumu | AZZMAR",
		Description: "Cross-platform mobile app development in Kenya by AZZMAR. We build Android and iOS applications with offline sync, clean UI, and secure API integration.",
		Robots:      "index, follow",
		OGImage:     "/projects/linda.png",
		OGImageAlt:  "Mobile App Development by AZZMAR in Kenya",
		Breadcrumb:  "Mobile App Development",
		ParentName:  "Services",
		ParentPath:  "/solutions",
		ServiceName: "Mobile App Development",
		Status:      http.StatusOK,
		ChangeFreq:  "monthly",
		Priority:    "0.8",
	},
	"/services/saas-development": {
		Path:        "/services/saas-development",
		Title:       "SaaS Development Company in Kenya | AZZMAR Kisumu",
		Description: "End-to-end SaaS development in Kenya by AZZMAR. From MVP architecture to multi-tenant cloud platforms, subscriptions, and APIs built in Kisumu and Nairobi.",
		Robots:      "index, follow",
		OGImage:     "/projects/nexuspos-multi-branch-retail-engine.svg",
		OGImageAlt:  "SaaS Development by AZZMAR in Kenya",
		Breadcrumb:  "SaaS Development",
		ParentName:  "Services",
		ParentPath:  "/solutions",
		ServiceName: "SaaS Development",
		Status:      http.StatusOK,
		ChangeFreq:  "monthly",
		Priority:    "0.8",
	},
	"/services/ui-ux-design": {
		Path:        "/services/ui-ux-design",
		Title:       "UI/UX Design & Website Designers in Kisumu, Kenya | AZZMAR",
		Description: "Human-centered UI/UX design in Kisumu and Kenya by AZZMAR. Wireframes, interactive prototypes, design systems, and accessible web and mobile interfaces.",
		Robots:      "index, follow",
		OGImage:     "/projects/somahub-digital-learning-assessment.svg",
		OGImageAlt:  "UI/UX Design by AZZMAR in Kisumu, Kenya",
		Breadcrumb:  "UI/UX Design",
		ParentName:  "Services",
		ParentPath:  "/solutions",
		ServiceName: "UI/UX Design",
		Status:      http.StatusOK,
		ChangeFreq:  "monthly",
		Priority:    "0.8",
	},
	"/services/it-consulting-support": {
		Path:        "/services/it-consulting-support",
		Title:       "IT Consulting, Support & Maintenance in Kisumu, Kenya | AZZMAR",
		Description: "Dependable IT consulting in Kisumu, software maintenance, cloud DevOps, security audits, and ongoing technical support for businesses across Kenya by AZZMAR.",
		Robots:      "index, follow",
		OGImage:     "/about/workspace.svg",
		OGImageAlt:  "IT Consulting and Support by AZZMAR in Kisumu, Kenya",
		Breadcrumb:  "IT Consulting and Support",
		ParentName:  "Services",
		ParentPath:  "/solutions",
		ServiceName: "IT Consulting and Support",
		Status:      http.StatusOK,
		ChangeFreq:  "monthly",
		Priority:    "0.8",
	},
	"/projects": {
		Path:        "/projects",
		Title:       "Software Projects & Web Platforms Built in Kenya | AZZMAR",
		Description: "Explore web applications, business management systems, legal websites, and digital platforms engineered by AZZMAR software developers in Kisumu and Nairobi.",
		Robots:      "index, follow",
		OGImage:     "/logo.jpg",
		OGImageAlt:  "AZZMAR Software Projects in Kenya",
		Breadcrumb:  "Our Work",
		Status:      http.StatusOK,
		ChangeFreq:  "monthly",
		Priority:    "0.8",
	},
	"/partners": {
		Path:        "/partners",
		Title:       "Technology Partnerships & Venture Co-Creation in Kenya | AZZMAR",
		Description: "Partner with AZZMAR in Kisumu and Nairobi for dedicated software engineering, venture co-creation, enterprise systems modernization, and API integrations.",
		Robots:      "index, follow",
		OGImage:     "/logo.jpg",
		OGImageAlt:  "Partner with AZZMAR in Kenya",
		Breadcrumb:  "Partners",
		Status:      http.StatusOK,
		ChangeFreq:  "monthly",
		Priority:    "0.7",
	},
	"/impact": {
		Path:        "/impact",
		Title:       "Engineering Impact & Milestones Across Kenya | AZZMAR",
		Description: "See AZZMAR's track record: 20+ software products shipped by five co-founders across Kisumu, Nairobi, Western Kenya, and remote collaborations.",
		Robots:      "index, follow",
		OGImage:     "/logo.jpg",
		OGImageAlt:  "AZZMAR Impact and Milestones",
		Breadcrumb:  "Impact & Milestones",
		Status:      http.StatusOK,
		ChangeFreq:  "monthly",
		Priority:    "0.7",
	},
	"/team": {
		Path:        "/team",
		Title:       "Our Co-Founders & Engineering Team in Kisumu & Nairobi | AZZMAR",
		Description: "Meet AZZMAR's five software engineering co-founders in Kisumu and Nairobi, Kenya specializing in full-stack web apps, Go, JavaScript, DevOps, QA, and UI/UX.",
		Robots:      "index, follow",
		OGImage:     "/logo.jpg",
		OGImageAlt:  "AZZMAR Five Co-Founders",
		Breadcrumb:  "Our Team",
		Status:      http.StatusOK,
		ChangeFreq:  "monthly",
		Priority:    "0.7",
	},
	"/faq": {
		Path:        "/faq",
		Title:       "Software Development FAQ | Kisumu & Kenya | AZZMAR",
		Description: "Answers to common questions about working with AZZMAR in Kisumu and Kenya: custom software services, IP code ownership, project process, and remote delivery.",
		Robots:      "index, follow",
		OGImage:     "/logo.jpg",
		OGImageAlt:  "AZZMAR Frequently Asked Questions",
		Breadcrumb:  "FAQ",
		IsFAQ:       true,
		Status:      http.StatusOK,
		ChangeFreq:  "monthly",
		Priority:    "0.7",
	},
	"/quote": {
		Path:        "/quote",
		Title:       "Request a Software or Website Quote in Kisumu, Kenya | AZZMAR",
		Description: "Request a tailored quote from AZZMAR for website design, custom software, web applications, mobile apps, or IT consulting in Kisumu and across Kenya.",
		Robots:      "index, follow",
		OGImage:     "/logo.jpg",
		OGImageAlt:  "Request a Quote from AZZMAR",
		Breadcrumb:  "Request a Quote",
		Status:      http.StatusOK,
		ChangeFreq:  "monthly",
		Priority:    "0.8",
	},
	"/contact": {
		Path:            "/contact",
		Title:           "Contact AZZMAR | Software & IT Company in Kisumu, Kenya",
		Description:     "Contact AZZMAR in Kisumu, Nairobi, or remotely via afrinit.tech@gmail.com to discuss custom software, business website development, or IT consulting.",
		Robots:          "index, follow",
		OGImage:         "/logo.jpg",
		OGImageAlt:      "Contact AZZMAR in Kisumu and Nairobi, Kenya",
		Breadcrumb:      "Contact",
		IsLocalBusiness: true,
		Status:          http.StatusOK,
		ChangeFreq:      "monthly",
		Priority:        "0.8",
	},
	"/admin": {
		Path:        "/admin",
		Title:       "Admin Sign In | AZZMAR",
		Description: "AZZMAR administrative sign-in portal.",
		Robots:      "noindex, nofollow",
		OGImage:     "/logo.jpg",
		OGImageAlt:  "AZZMAR Admin",
		Status:      http.StatusOK,
	},
}

var notFoundMeta = seoRouteMeta{
	Path:        "",
	Title:       "Page Not Found (404) | AZZMAR",
	Description: "The requested page could not be found on AZZMAR.",
	Robots:      "noindex, follow",
	OGImage:     "/logo.jpg",
	OGImageAlt:  "AZZMAR — Page Not Found",
	Status:      http.StatusNotFound,
}

var aliasRedirects = map[string]string{
	"/people":      "/team",
	"/get-a-quote": "/quote",
	"/services":    "/solutions",
}

func resolveCanonicalOrigin(publicURL string) string {
	trimmed := strings.TrimRight(strings.TrimSpace(publicURL), "/")
	if strings.HasPrefix(strings.ToLower(trimmed), "https://") {
		return trimmed
	}
	return defaultCanonicalOrigin
}

func resolveRedirect(rawPath string) (string, bool) {
	if rawPath == "" || rawPath == "/" || rawPath == "/api" || strings.HasPrefix(rawPath, "/api/") {
		return "", false
	}
	if len(rawPath) > 1 && strings.HasSuffix(rawPath, "/") {
		trimmed := strings.TrimRight(rawPath, "/")
		if trimmed == "" {
			trimmed = "/"
		}
		if dest, ok := aliasRedirects[trimmed]; ok {
			return dest, true
		}
		return trimmed, true
	}
	if dest, ok := aliasRedirects[rawPath]; ok {
		return dest, true
	}
	return "", false
}

func buildRobotsTxt(origin string) string {
	return fmt.Sprintf("User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: %s/sitemap.xml\n", origin)
}

func buildSitemapXML(origin string) string {
	var b strings.Builder
	b.WriteString(`<?xml version="1.0" encoding="UTF-8"?>` + "\n")
	b.WriteString(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">` + "\n")
	for _, p := range indexableOrder {
		meta := routeMetadata[p]
		b.WriteString("  <url>\n")
		b.WriteString(fmt.Sprintf("    <loc>%s%s</loc>\n", html.EscapeString(origin), html.EscapeString(meta.Path)))
		b.WriteString(fmt.Sprintf("    <changefreq>%s</changefreq>\n", meta.ChangeFreq))
		b.WriteString(fmt.Sprintf("    <priority>%s</priority>\n", meta.Priority))
		b.WriteString("  </url>\n")
	}
	b.WriteString("</urlset>\n")
	return b.String()
}

func buildRouteJSONLD(meta seoRouteMeta, origin string) string {
	if meta.Status != http.StatusOK || meta.Path == "/admin" {
		return ""
	}

	org := map[string]any{
		"@type":         "Organization",
		"@id":           origin + "/#organization",
		"name":          "AZZMAR",
		"alternateName": "azzmar",
		"url":           origin,
		"logo": map[string]any{
			"@type": "ImageObject",
			"url":   origin + "/logo.jpg",
		},
		"email":  "mailto:afrinit.tech@gmail.com",
		"sameAs": []string{"https://github.com/AFRINIT-TECH", "https://www.linkedin.com/company/afrinit/"},
		"address": map[string]any{
			"@type":           "PostalAddress",
			"addressLocality": "Kisumu",
			"addressRegion":   "Kisumu County",
			"addressCountry":  "KE",
		},
		"areaServed": []map[string]any{
			{"@type": "City", "name": "Kisumu"},
			{"@type": "City", "name": "Nairobi"},
			{"@type": "Country", "name": "Kenya"},
		},
		"founder": []map[string]any{
			{"@type": "Person", "name": "Michael Clay", "jobTitle": "Full-Stack Engineer and DevOps Engineer"},
			{"@type": "Person", "name": "Mercy Moraa", "jobTitle": "Full-Stack Developer and QA Engineer"},
			{"@type": "Person", "name": "Valentine Awili", "jobTitle": "Full-Stack Software Engineer"},
			{"@type": "Person", "name": "Millicent Adhiambo", "jobTitle": "Software Developer, Business Analyst and Project Manager"},
			{"@type": "Person", "name": "Grace Nyaboke", "jobTitle": "Software Developer and Frontend Lead"},
		},
		"contactPoint": map[string]any{
			"@type":             "ContactPoint",
			"contactType":       "sales",
			"email":             "afrinit.tech@gmail.com",
			"areaServed":        "KE",
			"availableLanguage": []string{"English"},
		},
	}

	website := map[string]any{
		"@type":         "WebSite",
		"@id":           origin + "/#website",
		"name":          "AZZMAR",
		"alternateName": "azzmar",
		"url":           origin,
		"inLanguage":    "en-KE",
		"publisher":     map[string]any{"@id": origin + "/#organization"},
	}

	graph := []any{org, website}

	if meta.IsLocalBusiness {
		graph = append(graph, map[string]any{
			"@type":         "ProfessionalService",
			"@id":           origin + "/#localbusiness",
			"name":          "AZZMAR",
			"alternateName": "azzmar",
			"description":   "Software development company in Kisumu and Nairobi, Kenya building custom software, business websites, web applications, mobile apps, SaaS platforms, UI/UX design, and IT consulting.",
			"url":           origin,
			"image":         origin + "/logo.jpg",
			"email":         "mailto:afrinit.tech@gmail.com",
			"sameAs":        []string{"https://github.com/AFRINIT-TECH", "https://www.linkedin.com/company/afrinit/"},
			"address": map[string]any{
				"@type":           "PostalAddress",
				"addressLocality": "Kisumu",
				"addressRegion":   "Kisumu County",
				"addressCountry":  "KE",
			},
			"areaServed": []map[string]any{
				{"@type": "City", "name": "Kisumu"},
				{"@type": "AdministrativeArea", "name": "Kisumu County"},
				{"@type": "City", "name": "Nairobi"},
				{"@type": "Country", "name": "Kenya"},
			},
			"parentOrganization": map[string]any{"@id": origin + "/#organization"},
		})
	}

	canonicalURL := origin + meta.Path
	if meta.Breadcrumb != "" {
		items := []map[string]any{
			{
				"@type":    "ListItem",
				"position": 1,
				"name":     "Home",
				"item":     origin + "/",
			},
		}
		if meta.ParentPath != "" {
			items = append(items,
				map[string]any{
					"@type":    "ListItem",
					"position": 2,
					"name":     meta.ParentName,
					"item":     origin + meta.ParentPath,
				},
				map[string]any{
					"@type":    "ListItem",
					"position": 3,
					"name":     meta.Breadcrumb,
					"item":     canonicalURL,
				},
			)
		} else {
			items = append(items, map[string]any{
				"@type":    "ListItem",
				"position": 2,
				"name":     meta.Breadcrumb,
				"item":     canonicalURL,
			})
		}
		graph = append(graph, map[string]any{
			"@type":           "BreadcrumbList",
			"@id":             canonicalURL + "#breadcrumb",
			"itemListElement": items,
		})
	}

	if meta.ServiceName != "" {
		graph = append(graph, map[string]any{
			"@type":       "Service",
			"@id":         canonicalURL + "#service",
			"name":        meta.ServiceName,
			"serviceType": meta.ServiceName,
			"description": meta.Description,
			"url":         canonicalURL,
			"provider":    map[string]any{"@id": origin + "/#organization"},
			"areaServed": []map[string]any{
				{"@type": "City", "name": "Kisumu"},
				{"@type": "City", "name": "Nairobi"},
				{"@type": "Country", "name": "Kenya"},
			},
		})
	}

	if meta.IsCatalog {
		var catalogItems []map[string]any
		pos := 1
		for _, p := range indexableOrder {
			if strings.HasPrefix(p, "/services/") {
				svc := routeMetadata[p]
				catalogItems = append(catalogItems, map[string]any{
					"@type":    "ListItem",
					"position": pos,
					"item": map[string]any{
						"@type":       "Service",
						"name":        svc.ServiceName,
						"description": svc.Description,
						"url":         origin + svc.Path,
						"provider":    map[string]any{"@id": origin + "/#organization"},
					},
				})
				pos++
			}
		}
		graph = append(graph, map[string]any{
			"@type":           "OfferCatalog",
			"@id":             canonicalURL + "#catalog",
			"name":            "AZZMAR Software Development Services",
			"url":             canonicalURL,
			"itemListElement": catalogItems,
		})
	}

	if meta.IsFAQ {
		graph = append(graph, map[string]any{
			"@type": "FAQPage",
			"@id":   canonicalURL + "#faq",
			"mainEntity": []map[string]any{
				{
					"@type": "Question",
					"name":  "Who is AZZMAR?",
					"acceptedAnswer": map[string]any{
						"@type": "Answer",
						"text":  "AZZMAR is a software development company founded by five co-founders: Michael Clay, Mercy Moraa, Valentine Awili, Millicent Adhiambo, and Grace Nyaboke. We are based in Kisumu and Nairobi, Kenya, and collaborate with clients remotely worldwide.",
					},
				},
				{
					"@type": "Question",
					"name":  "What kinds of software do you build?",
					"acceptedAnswer": map[string]any{
						"@type": "Answer",
						"text":  "We provide website design and development, custom software development, web application development, mobile app development, SaaS development, UI/UX design, and IT consulting and support.",
					},
				},
				{
					"@type": "Question",
					"name":  "Do we own the intellectual property and code you develop?",
					"acceptedAnswer": map[string]any{
						"@type": "Answer",
						"text":  "Yes, 100%. You retain full ownership of all source code, architecture designs, repositories, and technical assets with zero vendor lock-in.",
					},
				},
				{
					"@type": "Question",
					"name":  "Where are you located and do you work remotely?",
					"acceptedAnswer": map[string]any{
						"@type": "Answer",
						"text":  "We are based in Kisumu and Nairobi, Kenya, serving businesses across Kisumu County, Western Kenya, and Nairobi as well as remote clients across time zones.",
					},
				},
			},
		})
	}

	payload := map[string]any{
		"@context": "https://schema.org",
		"@graph":   graph,
	}
	encoded, err := json.Marshal(payload)
	if err != nil {
		return ""
	}
	return string(encoded)
}

func renderSEOHTML(baseHTML []byte, routePath string, origin string, googleVerification string) ([]byte, int, string) {
	meta, ok := routeMetadata[routePath]
	if !ok {
		meta = notFoundMeta
	}

	var xRobots string
	if meta.Path == "/admin" {
		xRobots = "noindex, nofollow"
	} else if meta.Status == http.StatusNotFound {
		xRobots = "noindex, follow"
	}

	startMarker := []byte("<!-- SEO_HEAD_START -->")
	endMarker := []byte("<!-- SEO_HEAD_END -->")
	startIdx := bytes.Index(baseHTML, startMarker)
	endIdx := bytes.Index(baseHTML, endMarker)
	if startIdx == -1 || endIdx == -1 || endIdx < startIdx {
		return baseHTML, meta.Status, xRobots
	}

	var canonicalURL string
	ogURL := origin
	if meta.Path != "" {
		canonicalURL = origin + meta.Path
		ogURL = canonicalURL
	}
	ogImage := origin + meta.OGImage

	var head strings.Builder
	head.WriteString("<!-- SEO_HEAD_START -->\n")
	head.WriteString(fmt.Sprintf("    <title>%s</title>\n", html.EscapeString(meta.Title)))
	head.WriteString(fmt.Sprintf("    <meta name=\"description\" content=\"%s\" />\n", html.EscapeString(meta.Description)))
	head.WriteString("    <meta name=\"author\" content=\"AZZMAR\" />\n")
	head.WriteString(fmt.Sprintf("    <meta name=\"robots\" content=\"%s\" />\n", html.EscapeString(meta.Robots)))
	if googleVerification != "" {
		head.WriteString(fmt.Sprintf("    <meta name=\"google-site-verification\" content=\"%s\" />\n", html.EscapeString(googleVerification)))
	}
	if canonicalURL != "" {
		head.WriteString(fmt.Sprintf("    <link rel=\"canonical\" href=\"%s\" />\n", html.EscapeString(canonicalURL)))
	}
	head.WriteString(fmt.Sprintf("    <meta property=\"og:title\" content=\"%s\" />\n", html.EscapeString(meta.Title)))
	head.WriteString(fmt.Sprintf("    <meta property=\"og:description\" content=\"%s\" />\n", html.EscapeString(meta.Description)))
	head.WriteString(fmt.Sprintf("    <meta property=\"og:url\" content=\"%s\" />\n", html.EscapeString(ogURL)))
	head.WriteString("    <meta property=\"og:site_name\" content=\"AZZMAR\" />\n")
	head.WriteString("    <meta property=\"og:locale\" content=\"en_KE\" />\n")
	head.WriteString("    <meta property=\"og:type\" content=\"website\" />\n")
	head.WriteString(fmt.Sprintf("    <meta property=\"og:image\" content=\"%s\" />\n", html.EscapeString(ogImage)))
	head.WriteString(fmt.Sprintf("    <meta property=\"og:image:alt\" content=\"%s\" />\n", html.EscapeString(meta.OGImageAlt)))
	head.WriteString("    <meta name=\"twitter:card\" content=\"summary_large_image\" />\n")
	head.WriteString(fmt.Sprintf("    <meta name=\"twitter:title\" content=\"%s\" />\n", html.EscapeString(meta.Title)))
	head.WriteString(fmt.Sprintf("    <meta name=\"twitter:description\" content=\"%s\" />\n", html.EscapeString(meta.Description)))
	head.WriteString(fmt.Sprintf("    <meta name=\"twitter:image\" content=\"%s\" />\n", html.EscapeString(ogImage)))

	if jsonLD := buildRouteJSONLD(meta, origin); jsonLD != "" {
		head.WriteString(fmt.Sprintf("    <script id=\"azzmar-jsonld\" type=\"application/ld+json\">%s</script>\n", jsonLD))
	}
	head.WriteString("    <!-- SEO_HEAD_END -->")

	var out bytes.Buffer
	out.Write(baseHTML[:startIdx])
	out.WriteString(head.String())
	out.Write(baseHTML[endIdx+len(endMarker):])
	return out.Bytes(), meta.Status, xRobots
}
