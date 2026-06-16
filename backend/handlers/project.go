package handlers

import (
	"drawing-review-system/database"
	"drawing-review-system/models"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

// CreateProjectRequest 创建项目请求
type CreateProjectRequest struct {
	Code        string     `json:"code" binding:"required"`
	Name        string     `json:"name" binding:"required"`
	Description string     `json:"description"`
	Address     string     `json:"address"`
	Client      string     `json:"client"`
	Designer    string     `json:"designer"`
	StartDate   *time.Time `json:"start_date"`
	EndDate     *time.Time `json:"end_date"`
	ManagerID   string     `json:"manager_id"`
}

// CreateProject 创建项目
func CreateProject(c *gin.Context) {
	var req CreateProjectRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	project := models.Project{
		Code:        req.Code,
		Name:        req.Name,
		Description: req.Description,
		Address:     req.Address,
		Client:      req.Client,
		Designer:    req.Designer,
		StartDate:   req.StartDate,
		EndDate:     req.EndDate,
		ManagerID:   req.ManagerID,
		Status:      "active",
	}

	if err := database.DB.Create(&project).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create project"})
		return
	}

	c.JSON(http.StatusCreated, project)
}

// GetProjects 获取项目列表
func GetProjects(c *gin.Context) {
	var projects []models.Project
	query := database.DB.Model(&models.Project{})

	// 搜索过滤
	if keyword := c.Query("keyword"); keyword != "" {
		query = query.Where("name LIKE ? OR code LIKE ?", "%"+keyword+"%", "%"+keyword+"%")
	}

	// 状态过滤
	if status := c.Query("status"); status != "" {
		query = query.Where("status = ?", status)
	}

	// 分页
	page := 1
	pageSize := 10
	if p := c.Query("page"); p != "" {
		page = parseInt(p)
	}
	if ps := c.Query("page_size"); ps != "" {
		pageSize = parseInt(ps)
	}

	var total int64
	query.Count(&total)

	query.Preload("Manager").Order("created_at DESC").
		Offset((page - 1) * pageSize).Limit(pageSize).Find(&projects)

	c.JSON(http.StatusOK, gin.H{
		"data":  projects,
		"total": total,
		"page":  page,
	})
}

// GetProject 获取项目详情
func GetProject(c *gin.Context) {
	id := c.Param("id")

	var project models.Project
	if err := database.DB.Preload("Manager").First(&project, "id = ?", id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
		return
	}

	c.JSON(http.StatusOK, project)
}

// UpdateProject 更新项目
func UpdateProject(c *gin.Context) {
	id := c.Param("id")

	var project models.Project
	if err := database.DB.First(&project, "id = ?", id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
		return
	}

	var req CreateProjectRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	project.Code = req.Code
	project.Name = req.Name
	project.Description = req.Description
	project.Address = req.Address
	project.Client = req.Client
	project.Designer = req.Designer
	project.StartDate = req.StartDate
	project.EndDate = req.EndDate
	project.ManagerID = req.ManagerID

	if err := database.DB.Save(&project).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update project"})
		return
	}

	c.JSON(http.StatusOK, project)
}

// DeleteProject 删除项目
func DeleteProject(c *gin.Context) {
	id := c.Param("id")

	if err := database.DB.Delete(&models.Project{}, "id = ?", id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete project"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Project deleted successfully"})
}

// GetProjectStats 获取项目统计
func GetProjectStats(c *gin.Context) {
	id := c.Param("id")

	var stats models.ProjectStats

	// 基础信息
	var project models.Project
	if err := database.DB.First(&project, "id = ?", id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
		return
	}

	stats.ProjectID = project.ID
	stats.ProjectName = project.Name

	// 统计图纸数量
	database.DB.Model(&models.Drawing{}).Where("project_id = ?", id).Count(&stats.TotalDrawings)

	// 统计版本数量
	database.DB.Model(&models.DrawingVersion{}).
		Joins("JOIN drawings ON drawing_versions.drawing_id = drawings.id").
		Where("drawings.project_id = ?", id).Count(&stats.TotalVersions)

	// 按状态统计版本
	database.DB.Model(&models.DrawingVersion{}).
		Joins("JOIN drawings ON drawing_versions.drawing_id = drawings.id").
		Where("drawings.project_id = ? AND drawing_versions.status = ?", id, "submitted").
		Count(&stats.PendingReview)

	database.DB.Model(&models.DrawingVersion{}).
		Joins("JOIN drawings ON drawing_versions.drawing_id = drawings.id").
		Where("drawings.project_id = ? AND drawing_versions.status = ?", id, "reviewing").
		Count(&stats.Reviewing)

	database.DB.Model(&models.DrawingVersion{}).
		Joins("JOIN drawings ON drawing_versions.drawing_id = drawings.id").
		Where("drawings.project_id = ? AND drawing_versions.status = ?", id, "approved").
		Count(&stats.Approved)

	database.DB.Model(&models.DrawingVersion{}).
		Joins("JOIN drawings ON drawing_versions.drawing_id = drawings.id").
		Where("drawings.project_id = ? AND drawing_versions.status = ?", id, "rejected").
		Count(&stats.Rejected)

	// 统计审查意见
	database.DB.Model(&models.Comment{}).
		Joins("JOIN drawing_versions ON comments.version_id = drawing_versions.id").
		Joins("JOIN drawings ON drawing_versions.drawing_id = drawings.id").
		Where("drawings.project_id = ?", id).Count(&stats.TotalComments)

	database.DB.Model(&models.Comment{}).
		Joins("JOIN drawing_versions ON comments.version_id = drawing_versions.id").
		Joins("JOIN drawings ON drawing_versions.drawing_id = drawings.id").
		Where("drawings.project_id = ? AND comments.status = ?", id, "open").
		Count(&stats.OpenComments)

	database.DB.Model(&models.Comment{}).
		Joins("JOIN drawing_versions ON comments.version_id = drawing_versions.id").
		Joins("JOIN drawings ON drawing_versions.drawing_id = drawings.id").
		Where("drawings.project_id = ? AND comments.status = ?", id, "resolved").
		Count(&stats.ResolvedComments)

	c.JSON(http.StatusOK, stats)
}

// GetDashboardStats 获取仪表盘统计
func GetDashboardStats(c *gin.Context) {
	var result = make(map[string]interface{})

	// 项目统计
	var projectCount int64
	database.DB.Model(&models.Project{}).Count(&projectCount)
	result["total_projects"] = projectCount

	var activeProjectCount int64
	database.DB.Model(&models.Project{}).Where("status = ?", "active").Count(&activeProjectCount)
	result["active_projects"] = activeProjectCount

	// 图纸统计
	var drawingCount int64
	database.DB.Model(&models.Drawing{}).Count(&drawingCount)
	result["total_drawings"] = drawingCount

	// 版本统计
	var versionCount int64
	database.DB.Model(&models.DrawingVersion{}).Count(&versionCount)
	result["total_versions"] = versionCount

	// 待审查
	var pendingCount int64
	database.DB.Model(&models.DrawingVersion{}).Where("status = ?", "submitted").Count(&pendingCount)
	result["pending_review"] = pendingCount

	// 审查中
	var reviewingCount int64
	database.DB.Model(&models.DrawingVersion{}).Where("status = ?", "reviewing").Count(&reviewingCount)
	result["reviewing"] = reviewingCount

	// 已通过
	var approvedCount int64
	database.DB.Model(&models.DrawingVersion{}).Where("status = ?", "approved").Count(&approvedCount)
	result["approved"] = approvedCount

	// 审查意见统计
	var commentCount int64
	database.DB.Model(&models.Comment{}).Count(&commentCount)
	result["total_comments"] = commentCount

	var openCommentCount int64
	database.DB.Model(&models.Comment{}).Where("status = ?", "open").Count(&openCommentCount)
	result["open_comments"] = openCommentCount

	// 专业统计
	var disciplineStats []models.DisciplineStats
	database.DB.Raw(`
		SELECT 
			d.id as discipline_id,
			d.name as discipline_name,
			d.code as discipline_code,
			COUNT(DISTINCT dr.id) as drawing_count,
			COUNT(DISTINCT dv.id) as version_count,
			COUNT(DISTINCT c.id) as comment_count
		FROM disciplines d
		LEFT JOIN drawings dr ON dr.discipline_id = d.id
		LEFT JOIN drawing_versions dv ON dv.drawing_id = dr.id
		LEFT JOIN comments c ON c.version_id = dv.id
		GROUP BY d.id, d.name, d.code
		ORDER BY d.sort_order
	`).Scan(&disciplineStats)

	result["discipline_stats"] = disciplineStats

	c.JSON(http.StatusOK, result)
}

func parseInt(s string) int {
	var n int
	for _, ch := range s {
		if ch >= '0' && ch <= '9' {
			n = n*10 + int(ch-'0')
		}
	}
	if n == 0 {
		return 1
	}
	return n
}
