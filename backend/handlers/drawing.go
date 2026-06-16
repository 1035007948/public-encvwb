package handlers

import (
	"drawing-review-system/database"
	"drawing-review-system/models"
	"fmt"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// CreateDrawingRequest 创建图纸请求
type CreateDrawingRequest struct {
	ProjectID    string `json:"project_id" binding:"required"`
	DisciplineID string `json:"discipline_id" binding:"required"`
	Code         string `json:"code" binding:"required"`
	Name         string `json:"name" binding:"required"`
	Description  string `json:"description"`
}

// CreateDrawing 创建图纸
func CreateDrawing(c *gin.Context) {
	var req CreateDrawingRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	drawing := models.Drawing{
		ProjectID:    req.ProjectID,
		DisciplineID: req.DisciplineID,
		Code:         req.Code,
		Name:         req.Name,
		Description:  req.Description,
	}

	if err := database.DB.Create(&drawing).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create drawing"})
		return
	}

	// 创建初始版本
	version := models.DrawingVersion{
		DrawingID: drawing.ID,
		VersionNo: "V1",
		Status:    "draft",
	}
	database.DB.Create(&version)

	// 更新当前版本
	drawing.CurrentVerID = version.ID
	database.DB.Save(&drawing)

	database.DB.Preload("Project").Preload("Discipline").Preload("CurrentVer").First(&drawing, "id = ?", drawing.ID)

	c.JSON(http.StatusCreated, drawing)
}

// GetDrawings 获取图纸列表
func GetDrawings(c *gin.Context) {
	var drawings []models.Drawing
	query := database.DB.Model(&models.Drawing{})

	// 项目过滤
	if projectID := c.Query("project_id"); projectID != "" {
		query = query.Where("project_id = ?", projectID)
	}

	// 专业过滤
	if disciplineID := c.Query("discipline_id"); disciplineID != "" {
		query = query.Where("discipline_id = ?", disciplineID)
	}

	// 搜索
	if keyword := c.Query("keyword"); keyword != "" {
		query = query.Where("name LIKE ? OR code LIKE ?", "%"+keyword+"%", "%"+keyword+"%")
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

	query.Preload("Project").Preload("Discipline").Preload("CurrentVer").
		Order("created_at DESC").
		Offset((page - 1) * pageSize).Limit(pageSize).Find(&drawings)

	c.JSON(http.StatusOK, gin.H{
		"data":  drawings,
		"total": total,
		"page":  page,
	})
}

// GetDrawing 获取图纸详情
func GetDrawing(c *gin.Context) {
	id := c.Param("id")

	var drawing models.Drawing
	if err := database.DB.Preload("Project").Preload("Discipline").
		Preload("CurrentVer").Preload("CurrentVer.Submitter").
		First(&drawing, "id = ?", id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Drawing not found"})
		return
	}

	c.JSON(http.StatusOK, drawing)
}

// UpdateDrawing 更新图纸
func UpdateDrawing(c *gin.Context) {
	id := c.Param("id")

	var drawing models.Drawing
	if err := database.DB.First(&drawing, "id = ?", id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Drawing not found"})
		return
	}

	var req CreateDrawingRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	drawing.Code = req.Code
	drawing.Name = req.Name
	drawing.Description = req.Description
	drawing.DisciplineID = req.DisciplineID

	if err := database.DB.Save(&drawing).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update drawing"})
		return
	}

	database.DB.Preload("Project").Preload("Discipline").Preload("CurrentVer").First(&drawing, "id = ?", drawing.ID)
	c.JSON(http.StatusOK, drawing)
}

// DeleteDrawing 删除图纸
func DeleteDrawing(c *gin.Context) {
	id := c.Param("id")

	if err := database.DB.Delete(&models.Drawing{}, "id = ?", id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete drawing"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Drawing deleted successfully"})
}

// CreateVersionRequest 创建版本请求
type CreateVersionRequest struct {
	Changes string `json:"changes"`
}

// CreateVersion 创建新版本
func CreateVersion(c *gin.Context) {
	drawingID := c.Param("id")
	userID, _ := c.Get("userID")

	var drawing models.Drawing
	if err := database.DB.First(&drawing, "id = ?", drawingID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Drawing not found"})
		return
	}

	var req CreateVersionRequest
	c.ShouldBindJSON(&req)

	// 获取最新版本号
	var lastVersion models.DrawingVersion
	database.DB.Where("drawing_id = ?", drawingID).Order("created_at DESC").First(&lastVersion)

	// 生成新版本号
	newVersionNo := generateNextVersion(lastVersion.VersionNo)

	version := models.DrawingVersion{
		DrawingID: drawingID,
		VersionNo: newVersionNo,
		Status:    "draft",
		Changes:   req.Changes,
	}

	if err := database.DB.Create(&version).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create version"})
		return
	}

	// 记录日志
	log := models.ReviewLog{
		VersionID:  version.ID,
		Action:     "create",
		OperatorID: userID.(string),
		ToStatus:   "draft",
		Remark:     "创建新版本 " + newVersionNo,
	}
	database.DB.Create(&log)

	database.DB.Preload("Submitter").First(&version, "id = ?", version.ID)
	c.JSON(http.StatusCreated, version)
}

// GetVersions 获取图纸版本列表
func GetVersions(c *gin.Context) {
	drawingID := c.Param("id")

	var versions []models.DrawingVersion
	database.DB.Where("drawing_id = ?", drawingID).
		Preload("Submitter").Preload("Reviewer").Preload("Approver").
		Order("created_at DESC").Find(&versions)

	c.JSON(http.StatusOK, versions)
}

// SubmitVersion 提交版本审查
func SubmitVersion(c *gin.Context) {
	versionID := c.Param("versionId")
	userID, _ := c.Get("userID")

	var version models.DrawingVersion
	if err := database.DB.First(&version, "id = ?", versionID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Version not found"})
		return
	}

	if version.Status != "draft" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Only draft version can be submitted"})
		return
	}

	now := time.Now()
	version.Status = "submitted"
	version.SubmitterID = userID.(string)
	version.SubmittedAt = &now

	if err := database.DB.Save(&version).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to submit version"})
		return
	}

	// 记录日志
	log := models.ReviewLog{
		VersionID:  version.ID,
		Action:     "submit",
		OperatorID: userID.(string),
		FromStatus: "draft",
		ToStatus:   "submitted",
		Remark:     "提交审查",
	}
	database.DB.Create(&log)

	database.DB.Preload("Submitter").First(&version, "id = ?", version.ID)
	c.JSON(http.StatusOK, version)
}

// StartReview 开始审查
func StartReview(c *gin.Context) {
	versionID := c.Param("versionId")
	userID, _ := c.Get("userID")

	var version models.DrawingVersion
	if err := database.DB.First(&version, "id = ?", versionID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Version not found"})
		return
	}

	if version.Status != "submitted" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Only submitted version can be reviewed"})
		return
	}

	version.Status = "reviewing"
	version.ReviewerID = userID.(string)

	if err := database.DB.Save(&version).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to start review"})
		return
	}

	// 记录日志
	log := models.ReviewLog{
		VersionID:  version.ID,
		Action:     "review",
		OperatorID: userID.(string),
		FromStatus: "submitted",
		ToStatus:   "reviewing",
		Remark:     "开始审查",
	}
	database.DB.Create(&log)

	database.DB.Preload("Reviewer").First(&version, "id = ?", version.ID)
	c.JSON(http.StatusOK, version)
}

// ReviewVersion 完成审查
func ReviewVersion(c *gin.Context) {
	versionID := c.Param("versionId")
	userID, _ := c.Get("userID")

	var req struct {
		Result string `json:"result" binding:"required,oneof=pass reject"`
		Remark string `json:"remark"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var version models.DrawingVersion
	if err := database.DB.First(&version, "id = ?", versionID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Version not found"})
		return
	}

	if version.Status != "reviewing" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Only reviewing version can be completed"})
		return
	}

	now := time.Now()
	version.ReviewedAt = &now

	var action, toStatus, remark string
	if req.Result == "pass" {
		version.Status = "reviewed"
		toStatus = "reviewed"
		action = "review_pass"
		remark = "审查通过"
	} else {
		version.Status = "rejected"
		toStatus = "rejected"
		action = "review_reject"
		remark = "审查驳回: " + req.Remark
	}

	if err := database.DB.Save(&version).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to complete review"})
		return
	}

	// 记录日志
	log := models.ReviewLog{
		VersionID:  version.ID,
		Action:     action,
		OperatorID: userID.(string),
		FromStatus: "reviewing",
		ToStatus:   toStatus,
		Remark:     remark,
	}
	database.DB.Create(&log)

	database.DB.Preload("Reviewer").First(&version, "id = ?", version.ID)
	c.JSON(http.StatusOK, version)
}

// ApproveVersion 审批版本
func ApproveVersion(c *gin.Context) {
	versionID := c.Param("versionId")
	userID, _ := c.Get("userID")

	var version models.DrawingVersion
	if err := database.DB.First(&version, "id = ?", versionID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Version not found"})
		return
	}

	if version.Status != "reviewed" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Only reviewed version can be approved"})
		return
	}

	now := time.Now()
	version.Status = "approved"
	version.ApproverID = userID.(string)
	version.ApprovedAt = &now

	if err := database.DB.Save(&version).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to approve version"})
		return
	}

	// 更新图纸当前版本
	var drawing models.Drawing
	database.DB.First(&drawing, "id = ?", version.DrawingID)
	drawing.CurrentVerID = version.ID
	database.DB.Save(&drawing)

	// 记录日志
	log := models.ReviewLog{
		VersionID:  version.ID,
		Action:     "approve",
		OperatorID: userID.(string),
		FromStatus: "reviewed",
		ToStatus:   "approved",
		Remark:     "审批通过",
	}
	database.DB.Create(&log)

	database.DB.Preload("Approver").First(&version, "id = ?", version.ID)
	c.JSON(http.StatusOK, version)
}

// GetVersion 获取版本详情
func GetVersion(c *gin.Context) {
	versionID := c.Param("versionId")

	var version models.DrawingVersion
	if err := database.DB.Preload("Drawing").Preload("Drawing.Project").
		Preload("Submitter").Preload("Reviewer").Preload("Approver").
		First(&version, "id = ?", versionID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Version not found"})
		return
	}

	c.JSON(http.StatusOK, version)
}

// CompareVersions 对比版本
func CompareVersions(c *gin.Context) {
	versionID1 := c.Query("v1")
	versionID2 := c.Query("v2")

	if versionID1 == "" || versionID2 == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Two version IDs required"})
		return
	}

	var v1, v2 models.DrawingVersion
	if err := database.DB.Preload("Comments", func(db *gorm.DB) *gorm.DB {
		return db.Where("parent_id IS NULL").Preload("Author")
	}).First(&v1, "id = ?", versionID1).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Version 1 not found"})
		return
	}

	if err := database.DB.Preload("Comments", func(db *gorm.DB) *gorm.DB {
		return db.Where("parent_id IS NULL").Preload("Author")
	}).First(&v2, "id = ?", versionID2).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Version 2 not found"})
		return
	}

	// 生成对比摘要
	summary := generateVersionSummary(&v1, &v2)

	c.JSON(http.StatusOK, gin.H{
		"version1": v1,
		"version2": v2,
		"summary":  summary,
	})
}

// GetReviewLogs 获取审查日志
func GetReviewLogs(c *gin.Context) {
	versionID := c.Param("versionId")

	var logs []models.ReviewLog
	database.DB.Where("version_id = ?", versionID).
		Preload("Operator").Order("created_at DESC").Find(&logs)

	c.JSON(http.StatusOK, logs)
}

// generateNextVersion 生成下一个版本号
func generateNextVersion(current string) string {
	if current == "" {
		return "V1"
	}
	var num int
	fmt.Sscanf(current, "V%d", &num)
	return fmt.Sprintf("V%d", num+1)
}

// generateVersionSummary 生成版本对比摘要
func generateVersionSummary(v1, v2 *models.DrawingVersion) map[string]interface{} {
	summary := make(map[string]interface{})

	// 状态变化
	if v1.Status != v2.Status {
		summary["status_changed"] = true
		summary["from_status"] = v1.Status
		summary["to_status"] = v2.Status
	}

	// 意见统计
	v1CommentCount := len(v1.Comments)
	v2CommentCount := len(v2.Comments)

	summary["v1_comment_count"] = v1CommentCount
	summary["v2_comment_count"] = v2CommentCount
	summary["comment_diff"] = v2CommentCount - v1CommentCount

	// 变更说明
	summary["v1_changes"] = v1.Changes
	summary["v2_changes"] = v2.Changes

	return summary
}
