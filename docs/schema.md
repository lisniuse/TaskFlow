# 数据模型 (Schema) 设计

> 此文档对应后端 `schema.prisma` 定义。

## User (用户)
| 字段名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| id | Int | 是 | 主键，自增 |
| username | String | 是 | 用户名，唯一 |
| email | String | 是 | 邮箱，唯一 |
| password | String | 是 | 加密后的密码 |
| createdAt | DateTime | 是 | 创建时间 |
| updatedAt | DateTime | 是 | 更新时间 |

## Team (团队)
| 字段名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| id | Int | 是 | 主键，自增 |
| name | String | 是 | 团队名称 |
| creatorId | Int | 是 | 创建人 ID (外键 -> User) |
| createdAt | DateTime | 是 | 创建时间 |
| updatedAt | DateTime | 是 | 更新时间 |

## TeamMember (团队成员)
| 字段名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| teamId | Int | 是 | 团队 ID (联合主键) |
| userId | Int | 是 | 用户 ID (联合主键) |
| joinedAt | DateTime | 是 | 加入时间 |

## TaskSection (任务分组/看板列)
| 字段名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| id | Int | 是 | 主键，自增 |
| name | String | 是 | 分组名称 (如：待办、进行中、测试) |
| teamId | Int | 是 | 所属团队 ID (外键 -> Team) |
| createdAt | DateTime | 是 | 创建时间 |
| updatedAt | DateTime | 是 | 更新时间 |

## Task (任务)
| 字段名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| id | Int | 是 | 主键 |
| title | String | 是 | 标题 |
| description | String | 否 | 描述 |
| status | Enum | 是 | TODO (待办) / IN_PROGRESS (进行中) / DONE (已完成) |
| dueDate | DateTime | 否 | 计划完成时间 |
| teamId | Int | 是 | 所属团队 ID (外键 -> Team) |
| sectionId | Int | 否 | 所属分组 ID (外键 -> TaskSection) |
| creatorId | Int | 是 | 创建人 ID (外键 -> User) |
| parentTaskId | Int | 否 | 父任务 ID (用于子任务) |
| createdAt | DateTime | 是 | 创建时间 |
| updatedAt | DateTime | 是 | 更新时间 |

## TaskHistory (任务历史)
| 字段名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| id | Int | 是 | 主键 |
| taskId | Int | 是 | 关联任务 ID |
| operatorId | Int | 是 | 操作人 ID |
| actionType | Enum | 是 | CREATE, UPDATE, STATUS_CHANGE, COMMENT, DELETE, ADD_SUBTASK |
| content | String | 否 | 操作详情或评论内容 |
| createdAt | DateTime | 是 | 操作时间 |

## 关联关系
*   **Assignees**: Task 与 User 的多对多关系（执行人）。
*   **Followers**: Task 与 User 的多对多关系（关注人）。
*   **SubTasks**: Task 自关联（父子任务）。
