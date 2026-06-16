package main

import (
	"drawing-review-system/database"
	"drawing-review-system/handlers"
	"drawing-review-system/middleware"
	"log"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	// Initialize database
	database.InitDB()

	// Create Gin router
	r := gin.Default()

	// CORS configuration
	config := cors.DefaultConfig()
	config.AllowOrigins = []string{"*"}
	config.AllowMethods = []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"}
	config.AllowHeaders = []string{"Origin", "Content-Type", "Accept", "Authorization"}
	r.Use(cors.New(config))

	// Public routes
	r.POST("/api/auth/login", handlers.Login)

	// Protected routes
	api := r.Group("/api")
	api.Use(middleware.AuthMiddleware())
	{
		// Auth
		api.GET("/auth/me", handlers.GetCurrentUser)
		api.POST("/auth/change-password", handlers.ChangePassword)

		// Dashboard
		api.GET("/dashboard/stats", handlers.GetDashboardStats)

		// Users
		api.GET("/users", handlers.GetUsers)
		api.GET("/users/:id", handlers.GetUser)
		api.POST("/users", middleware.RoleMiddleware("admin"), handlers.CreateUser)
		api.PUT("/users/:id", middleware.RoleMiddleware("admin"), handlers.UpdateUser)
		api.DELETE("/users/:id", middleware.RoleMiddleware("admin"), handlers.DeleteUser)
		api.POST("/users/:id/reset-password", middleware.RoleMiddleware("admin"), handlers.ResetPassword)

		// Disciplines
		api.GET("/disciplines", handlers.GetDisciplines)
		api.POST("/disciplines", middleware.RoleMiddleware("admin"), handlers.CreateDiscipline)
		api.PUT("/disciplines/:id", middleware.RoleMiddleware("admin"), handlers.UpdateDiscipline)
		api.DELETE("/disciplines/:id", middleware.RoleMiddleware("admin"), handlers.DeleteDiscipline)

		// Projects
		api.GET("/projects", handlers.GetProjects)
		api.GET("/projects/:id", handlers.GetProject)
		api.POST("/projects", handlers.CreateProject)
		api.PUT("/projects/:id", handlers.UpdateProject)
		api.DELETE("/projects/:id", handlers.DeleteProject)
		api.GET("/projects/:id/stats", handlers.GetProjectStats)

		// Drawings
		api.GET("/drawings", handlers.GetDrawings)
		api.GET("/drawings/:id", handlers.GetDrawing)
		api.POST("/drawings", handlers.CreateDrawing)
		api.PUT("/drawings/:id", handlers.UpdateDrawing)
		api.DELETE("/drawings/:id", handlers.DeleteDrawing)

		// Drawing Versions
		api.GET("/drawings/:id/versions", handlers.GetVersions)
		api.POST("/drawings/:id/versions", handlers.CreateVersion)
		api.GET("/versions/:versionId", handlers.GetVersion)
		api.POST("/versions/:versionId/submit", handlers.SubmitVersion)
		api.POST("/versions/:versionId/start-review", handlers.StartReview)
		api.POST("/versions/:versionId/review", handlers.ReviewVersion)
		api.POST("/versions/:versionId/approve", middleware.RoleMiddleware("admin", "approver"), handlers.ApproveVersion)
		api.GET("/versions/:versionId/logs", handlers.GetReviewLogs)
		api.GET("/versions/compare", handlers.CompareVersions)

		// Comments
		api.GET("/comments", handlers.GetComments)
		api.GET("/comments/:id", handlers.GetComment)
		api.POST("/comments", handlers.CreateComment)
		api.PUT("/comments/:id", handlers.UpdateComment)
		api.DELETE("/comments/:id", handlers.DeleteComment)
		api.POST("/comments/:id/resolve", handlers.ResolveComment)
		api.GET("/comments/stats", handlers.GetCommentStats)

		// Responses
		api.GET("/responses", handlers.GetResponses)
		api.POST("/responses", handlers.CreateResponse)
		api.POST("/responses/:id/review", handlers.ReviewResponse)
	}

	// Start server
	log.Println("Server starting on :8080")
	if err := r.Run(":8080"); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}
