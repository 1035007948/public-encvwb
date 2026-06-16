package handlers

import (
	"drawing-review-system/database"
	"drawing-review-system/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

// GetDisciplines 获取专业分类列表
func GetDisciplines(c *gin.Context) {
	var disciplines []models.Discipline
	database.DB.Order("sort_order").Find(&disciplines)
	c.JSON(http.StatusOK, disciplines)
}

// CreateDisciplineRequest 创建专业分类请求
type CreateDisciplineRequest struct {
	Code        string `json:"code" binding:"required"`
	Name        string `json:"name" binding:"required"`
	Description string `json:"description"`
	SortOrder   int    `json:"sort_order"`
}

// CreateDiscipline 创建专业分类
func CreateDiscipline(c *gin.Context) {
	var req CreateDisciplineRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	discipline := models.Discipline{
		Code:        req.Code,
		Name:        req.Name,
		Description: req.Description,
		SortOrder:   req.SortOrder,
	}

	if err := database.DB.Create(&discipline).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create discipline"})
		return
	}

	c.JSON(http.StatusCreated, discipline)
}

// UpdateDiscipline 更新专业分类
func UpdateDiscipline(c *gin.Context) {
	id := c.Param("id")

	var discipline models.Discipline
	if err := database.DB.First(&discipline, "id = ?", id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Discipline not found"})
		return
	}

	var req CreateDisciplineRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	discipline.Code = req.Code
	discipline.Name = req.Name
	discipline.Description = req.Description
	discipline.SortOrder = req.SortOrder

	if err := database.DB.Save(&discipline).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update discipline"})
		return
	}

	c.JSON(http.StatusOK, discipline)
}

// DeleteDiscipline 删除专业分类
func DeleteDiscipline(c *gin.Context) {
	id := c.Param("id")

	if err := database.DB.Delete(&models.Discipline{}, "id = ?", id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete discipline"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Discipline deleted successfully"})
}
