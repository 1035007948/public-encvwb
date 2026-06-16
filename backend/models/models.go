package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// User 用户模型
type User struct {
	ID        string         `json:"id" gorm:"primaryKey;type:char(36)"`
	Username  string         `json:"username" gorm:"uniqueIndex;not null"`
	Password  string         `json:"-" gorm:"not null"`
	Name      string         `json:"name" gorm:"not null"`
	Email     string         `json:"email"`
	Phone     string         `json:"phone"`
	Role      string         `json:"role" gorm:"default:'reviewer'"` // admin, reviewer, designer, approver
	Avatar    string         `json:"avatar"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"-" gorm:"index"`
}

func (u *User) BeforeCreate(tx *gorm.DB) error {
	if u.ID == "" {
		u.ID = uuid.New().String()
	}
	return nil
}

// Project 项目模型
type Project struct {
	ID          string         `json:"id" gorm:"primaryKey;type:char(36)"`
	Code        string         `json:"code" gorm:"uniqueIndex;not null"` // 项目编号
	Name        string         `json:"name" gorm:"not null"`
	Description string         `json:"description"`
	Address     string         `json:"address"`
	Client      string         `json:"client"`      // 建设单位
	Designer    string         `json:"designer"`    // 设计单位
	Status      string         `json:"status" gorm:"default:'active'"` // active, completed, archived
	StartDate   *time.Time     `json:"start_date"`
	EndDate     *time.Time     `json:"end_date"`
	ManagerID   string         `json:"manager_id" gorm:"type:char(36)"`
	Manager     *User          `json:"manager,omitempty" gorm:"foreignKey:ManagerID"`
	Drawings    []Drawing      `json:"drawings,omitempty" gorm:"foreignKey:ProjectID"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"-" gorm:"index"`
}

func (p *Project) BeforeCreate(tx *gorm.DB) error {
	if p.ID == "" {
		p.ID = uuid.New().String()
	}
	return nil
}

// Discipline 专业分类
type Discipline struct {
	ID          string         `json:"id" gorm:"primaryKey;type:char(36)"`
	Code        string         `json:"code" gorm:"uniqueIndex;not null"` // 专业代码：ARCH-建筑, STRU-结构, MEP-机电
	Name        string         `json:"name" gorm:"not null"`             // 专业名称
	Description string         `json:"description"`
	SortOrder   int            `json:"sort_order" gorm:"default:0"`
	Drawings    []Drawing      `json:"drawings,omitempty" gorm:"foreignKey:DisciplineID"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"-" gorm:"index"`
}

func (d *Discipline) BeforeCreate(tx *gorm.DB) error {
	if d.ID == "" {
		d.ID = uuid.New().String()
	}
	return nil
}

// Drawing 图纸模型
type Drawing struct {
	ID           string         `json:"id" gorm:"primaryKey;type:char(36)"`
	ProjectID    string         `json:"project_id" gorm:"type:char(36);not null;index"`
	Project      *Project       `json:"project,omitempty" gorm:"foreignKey:ProjectID"`
	DisciplineID string         `json:"discipline_id" gorm:"type:char(36);not null;index"`
	Discipline   *Discipline    `json:"discipline,omitempty" gorm:"foreignKey:DisciplineID"`
	Code         string         `json:"code" gorm:"not null;index"` // 图纸编号
	Name         string         `json:"name" gorm:"not null"`
	Description  string         `json:"description"`
	CurrentVerID string         `json:"current_version_id" gorm:"type:char(36)"`
	CurrentVer   *DrawingVersion `json:"current_version,omitempty" gorm:"foreignKey:CurrentVerID"`
	Versions     []DrawingVersion `json:"versions,omitempty" gorm:"foreignKey:DrawingID"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	DeletedAt    gorm.DeletedAt `json:"-" gorm:"index"`
}

func (d *Drawing) BeforeCreate(tx *gorm.DB) error {
	if d.ID == "" {
		d.ID = uuid.New().String()
	}
	return nil
}

// DrawingVersion 图纸版本
type DrawingVersion struct {
	ID           string         `json:"id" gorm:"primaryKey;type:char(36)"`
	DrawingID    string         `json:"drawing_id" gorm:"type:char(36);not null;index"`
	Drawing      *Drawing       `json:"drawing,omitempty" gorm:"foreignKey:DrawingID"`
	VersionNo    string         `json:"version_no" gorm:"not null"` // V1, V2, V3...
	FileURL      string         `json:"file_url"`
	FileName     string         `json:"file_name"`
	FileSize     int64          `json:"file_size"`
	Status       string         `json:"status" gorm:"default:'draft'"` // draft, submitted, reviewing, reviewed, approved, rejected
	SubmitterID  string         `json:"submitter_id" gorm:"type:char(36)"`
	Submitter    *User          `json:"submitter,omitempty" gorm:"foreignKey:SubmitterID"`
	SubmittedAt  *time.Time     `json:"submitted_at"`
	ReviewerID   string         `json:"reviewer_id" gorm:"type:char(36)"`
	Reviewer     *User          `json:"reviewer,omitempty" gorm:"foreignKey:ReviewerID"`
	ReviewedAt   *time.Time     `json:"reviewed_at"`
	ApproverID   string         `json:"approver_id" gorm:"type:char(36)"`
	Approver     *User          `json:"approver,omitempty" gorm:"foreignKey:ApproverID"`
	ApprovedAt   *time.Time     `json:"approved_at"`
	Comments     []Comment      `json:"comments,omitempty" gorm:"foreignKey:VersionID"`
	Changes      string         `json:"changes"` // 版本变更说明
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	DeletedAt    gorm.DeletedAt `json:"-" gorm:"index"`
}

func (dv *DrawingVersion) BeforeCreate(tx *gorm.DB) error {
	if dv.ID == "" {
		dv.ID = uuid.New().String()
	}
	return nil
}

// Comment 审查意见
type Comment struct {
	ID          string         `json:"id" gorm:"primaryKey;type:char(36)"`
	VersionID   string         `json:"version_id" gorm:"type:char(36);not null;index"`
	Version     *DrawingVersion `json:"version,omitempty" gorm:"foreignKey:VersionID"`
	ParentID    string         `json:"parent_id" gorm:"type:char(36);index"` // 父评论ID，用于回复
	Parent      *Comment       `json:"parent,omitempty" gorm:"foreignKey:ParentID"`
	Replies     []Comment      `json:"replies,omitempty" gorm:"foreignKey:ParentID"`
	AuthorID    string         `json:"author_id" gorm:"type:char(36);not null"`
	Author      *User          `json:"author,omitempty" gorm:"foreignKey:AuthorID"`
	Type        string         `json:"type" gorm:"default:'general'"` // general, major, minor, critical
	Content     string         `json:"content" gorm:"type:text;not null"`
	PositionX   float64        `json:"position_x"` // 图纸上的标注位置
	PositionY   float64        `json:"position_y"`
	PageNo      int            `json:"page_no"` // 页码
	Status      string         `json:"status" gorm:"default:'open'"` // open, resolved, closed
	ResolvedAt  *time.Time     `json:"resolved_at"`
	ResolvedBy  string         `json:"resolved_by" gorm:"type:char(36)"`
	Responses   []Response     `json:"responses,omitempty" gorm:"foreignKey:CommentID"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"-" gorm:"index"`
}

func (c *Comment) BeforeCreate(tx *gorm.DB) error {
	if c.ID == "" {
		c.ID = uuid.New().String()
	}
	return nil
}

// Response 整改回复
type Response struct {
	ID         string         `json:"id" gorm:"primaryKey;type:char(36)"`
	CommentID  string         `json:"comment_id" gorm:"type:char(36);not null;index"`
	Comment    *Comment       `json:"comment,omitempty" gorm:"foreignKey:CommentID"`
	AuthorID   string         `json:"author_id" gorm:"type:char(36);not null"`
	Author     *User          `json:"author,omitempty" gorm:"foreignKey:AuthorID"`
	Content    string         `json:"content" gorm:"type:text;not null"`
	Attachments string        `json:"attachments"` // 附件JSON数组
	Status     string         `json:"status" gorm:"default:'submitted'"` // submitted, accepted, rejected
	ReviewedAt *time.Time     `json:"reviewed_at"`
	ReviewedBy string         `json:"reviewed_by" gorm:"type:char(36)"`
	CreatedAt  time.Time      `json:"created_at"`
	UpdatedAt  time.Time      `json:"updated_at"`
	DeletedAt  gorm.DeletedAt `json:"-" gorm:"index"`
}

func (r *Response) BeforeCreate(tx *gorm.DB) error {
	if r.ID == "" {
		r.ID = uuid.New().String()
	}
	return nil
}

// ReviewLog 审查日志
type ReviewLog struct {
	ID         string         `json:"id" gorm:"primaryKey;type:char(36)"`
	VersionID  string         `json:"version_id" gorm:"type:char(36);not null;index"`
	Version    *DrawingVersion `json:"version,omitempty" gorm:"foreignKey:VersionID"`
	Action     string         `json:"action" gorm:"not null"` // submit, review, approve, reject, revise
	OperatorID string         `json:"operator_id" gorm:"type:char(36);not null"`
	Operator   *User          `json:"operator,omitempty" gorm:"foreignKey:OperatorID"`
	FromStatus string         `json:"from_status"`
	ToStatus   string         `json:"to_status"`
	Remark     string         `json:"remark"`
	CreatedAt  time.Time      `json:"created_at"`
	DeletedAt  gorm.DeletedAt `json:"-" gorm:"index"`
}

func (rl *ReviewLog) BeforeCreate(tx *gorm.DB) error {
	if rl.ID == "" {
		rl.ID = uuid.New().String()
	}
	return nil
}

// Statistics 统计视图（非实体表）
type ProjectStats struct {
	ProjectID       string `json:"project_id"`
	ProjectName     string `json:"project_name"`
	TotalDrawings   int64  `json:"total_drawings"`
	TotalVersions   int64  `json:"total_versions"`
	PendingReview   int64  `json:"pending_review"`
	Reviewing       int64  `json:"reviewing"`
	Approved        int64  `json:"approved"`
	Rejected        int64  `json:"rejected"`
	TotalComments   int64  `json:"total_comments"`
	OpenComments    int64  `json:"open_comments"`
	ResolvedComments int64 `json:"resolved_comments"`
}

type DisciplineStats struct {
	DisciplineID    string `json:"discipline_id"`
	DisciplineName  string `json:"discipline_name"`
	DisciplineCode  string `json:"discipline_code"`
	DrawingCount    int64  `json:"drawing_count"`
	VersionCount    int64  `json:"version_count"`
	CommentCount    int64  `json:"comment_count"`
}
