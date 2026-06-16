package handlers

import (
	"drawing-review-system/database"
	"drawing-review-system/models"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

// CreateCommentRequest 创建审查意见请求
type CreateCommentRequest struct {
	VersionID string  `json:"version_id" binding:"required"`
	Type      string  `json:"type" binding:"required,oneof=general major minor critical"`
	Content   string  `json:"content" binding:"required"`
	PositionX float64 `json:"position_x"`
	PositionY float64 `json:"position_y"`
	PageNo    int     `json:"page_no"`
}

// CreateComment 创建审查意见
func CreateComment(c *gin.Context) {
	userID, _ := c.Get("userID")

	var req CreateCommentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// 检查版本是否存在
	var version models.DrawingVersion
	if err := database.DB.First(&version, "id = ?", req.VersionID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Version not found"})
		return
	}

	comment := models.Comment{
		VersionID: req.VersionID,
		AuthorID:  userID.(string),
		Type:      req.Type,
		Content:   req.Content,
		PositionX: req.PositionX,
		PositionY: req.PositionY,
		PageNo:    req.PageNo,
		Status:    "open",
	}

	if err := database.DB.Create(&comment).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create comment"})
		return
	}

	database.DB.Preload("Author").First(&comment, "id = ?", comment.ID)
	c.JSON(http.StatusCreated, comment)
}

// GetComments 获取审查意见列表
func GetComments(c *gin.Context) {
	versionID := c.Query("version_id")

	var comments []models.Comment
	query := database.DB.Model(&models.Comment{}).Where("parent_id IS NULL")

	// 版本过滤
	if versionID != "" {
		query = query.Where("version_id = ?", versionID)
	}

	// 状态过滤
	if status := c.Query("status"); status != "" {
		query = query.Where("status = ?", status)
	}

	// 类型过滤
	if commentType := c.Query("type"); commentType != "" {
		query = query.Where("type = ?", commentType)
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

	query.Preload("Author").Preload("Version").Preload("Version.Drawing").
		Order("created_at DESC").
		Offset((page - 1) * pageSize).Limit(pageSize).Find(&comments)

	c.JSON(http.StatusOK, gin.H{
		"data":  comments,
		"total": total,
		"page":  page,
	})
}

// GetComment 获取审查意见详情
func GetComment(c *gin.Context) {
	id := c.Param("id")

	var comment models.Comment
	if err := database.DB.Preload("Author").Preload("Version").
		Preload("Responses").Preload("Responses.Author").
		First(&comment, "id = ?", id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Comment not found"})
		return
	}

	c.JSON(http.StatusOK, comment)
}

// UpdateComment 更新审查意见
func UpdateComment(c *gin.Context) {
	id := c.Param("id")
	userID, _ := c.Get("userID")

	var comment models.Comment
	if err := database.DB.First(&comment, "id = ?", id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Comment not found"})
		return
	}

	// 只能修改自己的意见
	if comment.AuthorID != userID.(string) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Can only update your own comments"})
		return
	}

	var req struct {
		Type    string `json:"type"`
		Content string `json:"content"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.Type != "" {
		comment.Type = req.Type
	}
	if req.Content != "" {
		comment.Content = req.Content
	}

	if err := database.DB.Save(&comment).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update comment"})
		return
	}

	database.DB.Preload("Author").First(&comment, "id = ?", comment.ID)
	c.JSON(http.StatusOK, comment)
}

// DeleteComment 删除审查意见
func DeleteComment(c *gin.Context) {
	id := c.Param("id")
	userID, _ := c.Get("userID")
	userRole, _ := c.Get("role")

	var comment models.Comment
	if err := database.DB.First(&comment, "id = ?", id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Comment not found"})
		return
	}

	// 只能删除自己的意见，管理员除外
	if comment.AuthorID != userID.(string) && userRole != "admin" {
		c.JSON(http.StatusForbidden, gin.H{"error": "Can only delete your own comments"})
		return
	}

	if err := database.DB.Delete(&comment).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete comment"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Comment deleted successfully"})
}

// ResolveComment 解决审查意见
func ResolveComment(c *gin.Context) {
	id := c.Param("id")
	userID, _ := c.Get("userID")

	var comment models.Comment
	if err := database.DB.First(&comment, "id = ?", id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Comment not found"})
		return
	}

	if comment.Status != "open" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Comment is already resolved"})
		return
	}

	now := time.Now()
	comment.Status = "resolved"
	comment.ResolvedAt = &now
	comment.ResolvedBy = userID.(string)

	if err := database.DB.Save(&comment).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to resolve comment"})
		return
	}

	database.DB.Preload("Author").First(&comment, "id = ?", comment.ID)
	c.JSON(http.StatusOK, comment)
}

// CreateResponseRequest 创建整改回复请求
type CreateResponseRequest struct {
	CommentID   string `json:"comment_id" binding:"required"`
	Content     string `json:"content" binding:"required"`
	Attachments string `json:"attachments"`
}

// CreateResponse 创建整改回复
func CreateResponse(c *gin.Context) {
	userID, _ := c.Get("userID")

	var req CreateResponseRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// 检查意见是否存在
	var comment models.Comment
	if err := database.DB.First(&comment, "id = ?", req.CommentID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Comment not found"})
		return
	}

	response := models.Response{
		CommentID:   req.CommentID,
		AuthorID:    userID.(string),
		Content:     req.Content,
		Attachments: req.Attachments,
		Status:      "submitted",
	}

	if err := database.DB.Create(&response).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create response"})
		return
	}

	database.DB.Preload("Author").First(&response, "id = ?", response.ID)
	c.JSON(http.StatusCreated, response)
}

// GetResponses 获取整改回复列表
func GetResponses(c *gin.Context) {
	commentID := c.Query("comment_id")
	if commentID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "comment_id is required"})
		return
	}

	var responses []models.Response
	database.DB.Where("comment_id = ?", commentID).
		Preload("Author").Order("created_at DESC").Find(&responses)

	c.JSON(http.StatusOK, responses)
}

// ReviewResponse 审核整改回复
func ReviewResponse(c *gin.Context) {
	id := c.Param("id")
	userID, _ := c.Get("userID")

	var req struct {
		Result string `json:"result" binding:"required,oneof=accept reject"`
		Remark string `json:"remark"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var response models.Response
	if err := database.DB.First(&response, "id = ?", id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Response not found"})
		return
	}

	if response.Status != "submitted" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Response is already reviewed"})
		return
	}

	now := time.Now()
	response.Status = req.Result + "ed"
	response.ReviewedAt = &now
	response.ReviewedBy = userID.(string)

	if err := database.DB.Save(&response).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to review response"})
		return
	}

	// 如果接受回复，自动解决意见
	if req.Result == "accept" {
		var comment models.Comment
		database.DB.First(&comment, "id = ?", response.CommentID)
		comment.Status = "resolved"
		comment.ResolvedAt = &now
		comment.ResolvedBy = userID.(string)
		database.DB.Save(&comment)
	}

	database.DB.Preload("Author").First(&response, "id = ?", response.ID)
	c.JSON(http.StatusOK, response)
}

// GetCommentStats 获取意见统计
func GetCommentStats(c *gin.Context) {
	versionID := c.Query("version_id")
	projectID := c.Query("project_id")

	stats := make(map[string]interface{})

	// 按类型统计
	var typeStats []struct {
		Type  string `json:"type"`
		Count int64  `json:"count"`
	}

	query := database.DB.Model(&models.Comment{})
	if versionID != "" {
		query = query.Where("version_id = ?", versionID)
	}
	if projectID != "" {
		query = query.Joins("JOIN drawing_versions ON comments.version_id = drawing_versions.id").
			Joins("JOIN drawings ON drawing_versions.drawing_id = drawings.id").
			Where("drawings.project_id = ?", projectID)
	}
	query.Select("type, COUNT(*) as count").Group("type").Scan(&typeStats)
	stats["by_type"] = typeStats

	// 按状态统计
	var statusStats []struct {
		Status string `json:"status"`
		Count  int64  `json:"count"`
	}

	query = database.DB.Model(&models.Comment{})
	if versionID != "" {
		query = query.Where("version_id = ?", versionID)
	}
	if projectID != "" {
		query = query.Joins("JOIN drawing_versions ON comments.version_id = drawing_versions.id").
			Joins("JOIN drawings ON drawing_versions.drawing_id = drawings.id").
			Where("drawings.project_id = ?", projectID)
	}
	query.Select("status, COUNT(*) as count").Group("status").Scan(&statusStats)
	stats["by_status"] = statusStats

	c.JSON(http.StatusOK, stats)
}
