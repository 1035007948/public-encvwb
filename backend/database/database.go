package database

import (
	"drawing-review-system/models"
	"fmt"
	"log"
	"time"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

func InitDB() *gorm.DB {
	var err error
	DB, err = gorm.Open(sqlite.Open("drawing_review.db"), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	// Auto migrate tables
	err = DB.AutoMigrate(
		&models.User{},
		&models.Project{},
		&models.Discipline{},
		&models.Drawing{},
		&models.DrawingVersion{},
		&models.Comment{},
		&models.Response{},
		&models.ReviewLog{},
	)
	if err != nil {
		log.Fatal("Failed to migrate database:", err)
	}

	// Initialize seed data
	initSeedData()

	fmt.Println("Database initialized successfully")
	return DB
}

func initSeedData() {
	// Check if users exist
	var userCount int64
	DB.Model(&models.User{}).Count(&userCount)
	if userCount > 0 {
		return
	}

	fmt.Println("Initializing seed data...")

	// Create admin user
	adminPassword, _ := bcrypt.GenerateFromPassword([]byte("admin123"), bcrypt.DefaultCost)
	admin := models.User{
		Username: "admin",
		Password: string(adminPassword),
		Name:     "系统管理员",
		Email:    "admin@example.com",
		Role:     "admin",
	}
	DB.Create(&admin)

	// Create reviewer user
	reviewerPassword, _ := bcrypt.GenerateFromPassword([]byte("reviewer123"), bcrypt.DefaultCost)
	reviewer := models.User{
		Username: "reviewer",
		Password: string(reviewerPassword),
		Name:     "审查员",
		Email:    "reviewer@example.com",
		Role:     "reviewer",
	}
	DB.Create(&reviewer)

	// Create designer user
	designerPassword, _ := bcrypt.GenerateFromPassword([]byte("designer123"), bcrypt.DefaultCost)
	designer := models.User{
		Username: "designer",
		Password: string(designerPassword),
		Name:     "设计师",
		Email:    "designer@example.com",
		Role:     "designer",
	}
	DB.Create(&designer)

	// Create approver user
	approverPassword, _ := bcrypt.GenerateFromPassword([]byte("approver123"), bcrypt.DefaultCost)
	approver := models.User{
		Username: "approver",
		Password: string(approverPassword),
		Name:     "审批人",
		Email:    "approver@example.com",
		Role:     "approver",
	}
	DB.Create(&approver)

	// Create disciplines
	disciplines := []models.Discipline{
		{Code: "ARCH", Name: "建筑", Description: "建筑设计专业", SortOrder: 1},
		{Code: "STRU", Name: "结构", Description: "结构设计专业", SortOrder: 2},
		{Code: "MEP", Name: "机电", Description: "机电设计专业", SortOrder: 3},
		{Code: "CIV", Name: "给排水", Description: "给排水设计专业", SortOrder: 4},
		{Code: "ELEC", Name: "电气", Description: "电气设计专业", SortOrder: 5},
		{Code: "HVAC", Name: "暖通", Description: "暖通设计专业", SortOrder: 6},
	}
	for _, d := range disciplines {
		DB.Create(&d)
	}

	// Create sample projects
	projects := []models.Project{
		{
			Code:        "PRJ-2024-001",
			Name:        "某商业综合体项目",
			Description: "位于市中心的大型商业综合体，包含购物中心、办公楼和酒店",
			Address:     "某市某区某路123号",
			Client:      "某地产开发有限公司",
			Designer:    "某建筑设计研究院",
			Status:      "active",
			ManagerID:   admin.ID,
		},
		{
			Code:        "PRJ-2024-002",
			Name:        "某住宅小区项目",
			Description: "高端住宅小区，包含多层住宅、别墅及配套设施",
			Address:     "某市新区某大道456号",
			Client:      "某置业发展有限公司",
			Designer:    "某建筑设计院",
			Status:      "active",
			ManagerID:   admin.ID,
		},
		{
			Code:        "PRJ-2024-003",
			Name:        "某学校建设项目",
			Description: "新建小学及幼儿园，包含教学楼、操场、食堂等",
			Address:     "某市教育园区789号",
			Client:      "某市教育局",
			Designer:    "某教育建筑设计院",
			Status:      "active",
			ManagerID:   reviewer.ID,
		},
	}
	for i := range projects {
		DB.Create(&projects[i])
	}

	// Get disciplines
	var archDisc, struDisc, mepDisc models.Discipline
	DB.Where("code = ?", "ARCH").First(&archDisc)
	DB.Where("code = ?", "STRU").First(&struDisc)
	DB.Where("code = ?", "MEP").First(&mepDisc)

	// Create sample drawings for project 1
	drawings := []models.Drawing{
		{ProjectID: projects[0].ID, DisciplineID: archDisc.ID, Code: "ARCH-001", Name: "总平面图", Description: "项目总平面布置图"},
		{ProjectID: projects[0].ID, DisciplineID: archDisc.ID, Code: "ARCH-002", Name: "一层平面图", Description: "一层建筑平面图"},
		{ProjectID: projects[0].ID, DisciplineID: archDisc.ID, Code: "ARCH-003", Name: "二层平面图", Description: "二层建筑平面图"},
		{ProjectID: projects[0].ID, DisciplineID: struDisc.ID, Code: "STRU-001", Name: "基础平面图", Description: "基础结构平面图"},
		{ProjectID: projects[0].ID, DisciplineID: struDisc.ID, Code: "STRU-002", Name: "结构配筋图", Description: "主体结构配筋图"},
		{ProjectID: projects[0].ID, DisciplineID: mepDisc.ID, Code: "MEP-001", Name: "给排水平面图", Description: "给排水系统平面图"},
		{ProjectID: projects[1].ID, DisciplineID: archDisc.ID, Code: "ARCH-101", Name: "总平面图", Description: "小区总平面布置图"},
		{ProjectID: projects[1].ID, DisciplineID: archDisc.ID, Code: "ARCH-102", Name: "1号楼平面图", Description: "1号楼建筑平面图"},
		{ProjectID: projects[2].ID, DisciplineID: archDisc.ID, Code: "ARCH-201", Name: "教学楼平面图", Description: "教学楼建筑平面图"},
	}
	for i := range drawings {
		DB.Create(&drawings[i])
	}

	// Create versions for drawings
	now := time.Now()
	yesterday := now.Add(-24 * time.Hour)
	twoDaysAgo := now.Add(-48 * time.Hour)

	versions := []models.DrawingVersion{
		{DrawingID: drawings[0].ID, VersionNo: "V1", Status: "approved", SubmitterID: designer.ID, SubmittedAt: &twoDaysAgo, ReviewerID: reviewer.ID, ReviewedAt: &yesterday, ApproverID: approver.ID, ApprovedAt: &now, Changes: "初始版本"},
		{DrawingID: drawings[0].ID, VersionNo: "V2", Status: "reviewing", SubmitterID: designer.ID, SubmittedAt: &yesterday, ReviewerID: reviewer.ID, Changes: "根据审查意见修改总平面布局"},
		{DrawingID: drawings[1].ID, VersionNo: "V1", Status: "submitted", SubmitterID: designer.ID, SubmittedAt: &yesterday, Changes: "初始版本"},
		{DrawingID: drawings[2].ID, VersionNo: "V1", Status: "draft", Changes: "初始版本"},
		{DrawingID: drawings[3].ID, VersionNo: "V1", Status: "approved", SubmitterID: designer.ID, SubmittedAt: &twoDaysAgo, ReviewerID: reviewer.ID, ReviewedAt: &yesterday, ApproverID: approver.ID, ApprovedAt: &now, Changes: "初始版本"},
		{DrawingID: drawings[4].ID, VersionNo: "V1", Status: "reviewed", SubmitterID: designer.ID, SubmittedAt: &twoDaysAgo, ReviewerID: reviewer.ID, ReviewedAt: &yesterday, Changes: "初始版本"},
		{DrawingID: drawings[5].ID, VersionNo: "V1", Status: "submitted", SubmitterID: designer.ID, SubmittedAt: &yesterday, Changes: "初始版本"},
		{DrawingID: drawings[6].ID, VersionNo: "V1", Status: "approved", SubmitterID: designer.ID, SubmittedAt: &twoDaysAgo, ReviewerID: reviewer.ID, ReviewedAt: &yesterday, ApproverID: approver.ID, ApprovedAt: &now, Changes: "初始版本"},
		{DrawingID: drawings[7].ID, VersionNo: "V1", Status: "draft", Changes: "初始版本"},
		{DrawingID: drawings[8].ID, VersionNo: "V1", Status: "submitted", SubmitterID: designer.ID, SubmittedAt: &yesterday, Changes: "初始版本"},
	}
	for i := range versions {
		DB.Create(&versions[i])
	}

	// Update current version for drawings
	for i := range drawings {
		var latestVersion models.DrawingVersion
		DB.Where("drawing_id = ? AND status = ?", drawings[i].ID, "approved").Order("created_at DESC").First(&latestVersion)
		if latestVersion.ID != "" {
			drawings[i].CurrentVerID = latestVersion.ID
			DB.Save(&drawings[i])
		}
	}

	// Create sample comments
	comments := []models.Comment{
		{VersionID: versions[1].ID, AuthorID: reviewer.ID, Type: "major", Content: "总平面图中消防通道宽度不足，建议调整至4米以上", Status: "open"},
		{VersionID: versions[1].ID, AuthorID: reviewer.ID, Type: "minor", Content: "图例说明需要补充完整", Status: "open"},
		{VersionID: versions[2].ID, AuthorID: reviewer.ID, Type: "general", Content: "一层平面图功能分区合理，符合设计要求", Status: "open"},
		{VersionID: versions[4].ID, AuthorID: reviewer.ID, Type: "critical", Content: "基础配筋不符合抗震要求，需重新计算", Status: "open"},
		{VersionID: versions[4].ID, AuthorID: reviewer.ID, Type: "major", Content: "基础埋深需要根据地质报告进一步确认", Status: "open"},
		{VersionID: versions[6].ID, AuthorID: reviewer.ID, Type: "minor", Content: "给排水管线标注不够清晰", Status: "open"},
	}
	for i := range comments {
		DB.Create(&comments[i])
	}

	// Create sample review logs
	logs := []models.ReviewLog{
		{VersionID: versions[0].ID, Action: "submit", OperatorID: designer.ID, FromStatus: "draft", ToStatus: "submitted", Remark: "提交审查"},
		{VersionID: versions[0].ID, Action: "review", OperatorID: reviewer.ID, FromStatus: "submitted", ToStatus: "reviewing", Remark: "开始审查"},
		{VersionID: versions[0].ID, Action: "review_pass", OperatorID: reviewer.ID, FromStatus: "reviewing", ToStatus: "reviewed", Remark: "审查通过"},
		{VersionID: versions[0].ID, Action: "approve", OperatorID: approver.ID, FromStatus: "reviewed", ToStatus: "approved", Remark: "审批通过"},
		{VersionID: versions[1].ID, Action: "submit", OperatorID: designer.ID, FromStatus: "draft", ToStatus: "submitted", Remark: "提交审查"},
		{VersionID: versions[1].ID, Action: "review", OperatorID: reviewer.ID, FromStatus: "submitted", ToStatus: "reviewing", Remark: "开始审查"},
	}
	for i := range logs {
		DB.Create(&logs[i])
	}

	fmt.Println("Seed data initialized successfully")
}
