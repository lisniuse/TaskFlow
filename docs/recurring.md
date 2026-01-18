# 定时重复任务功能规划

## 1. 数据模型扩展方案

在 `Task` 表中增加重复规则字段，或关联 `RecurringRule` 表。

```prisma
model RecurringRule {
  id        Int      @id @default(autoincrement())
  taskId    Int      @unique // 关联原始任务（模板任务）
  task      Task     @relation(fields: [taskId], references: [id])
  
  // 重复频率
  frequency Frequency // DAILY, WEEKLY, MONTHLY, CUSTOM
  
  // 间隔（例如每 2 周）
  interval  Int      @default(1)
  
  // 具体规则（例如每周一、周三），可存储为 JSON 或 Bitmask
  byWeekDay String?  // "MON,WED"
  
  // 截止重复时间
  until     DateTime?
  
  // 最大重复次数
  count     Int?
  
  // 下次生成时间
  nextRunAt DateTime
  
  createdAt DateTime @default(now())
}

enum Frequency {
  DAILY
  WEEKLY
  MONTHLY
  YEARLY
}
```

## 2. 业务流程

1.  **创建重复任务**：
    *   用户创建一个任务，并标记为“每周一重复”。
    *   后端保存该任务，并创建一个 `RecurringRule` 记录，计算出下一次生成的日期（下周一），存入 `nextRunAt`。

2.  **生成重复任务**：
    *   定时任务（Cron）每天凌晨扫描 `RecurringRule` 表。
    *   查找 `nextRunAt <= CurrentTime` 的规则。
    *   基于关联的模板任务（`taskId`），**复制**一份新任务（包含标题、描述、执行人等，但状态重置为 TODO）。
    *   计算并更新规则的 `nextRunAt` 为下下周一。

3.  **关联关系**：
    *   新生成的任务通常不与原任务强关联，或者是作为“系列任务”存在。
    *   可以在 `Task` 表添加 `recurringRuleId` 字段，标识该任务是由哪个规则生成的。

## 3. 核心服务设计

*   **Recurring Task Manager**：
    *   负责解析 RRule (Recurrence Rule) 标准（可使用 `rrule` 库）。
    *   计算 `nextRunAt`。

*   **Job Runner**：
    *   每天执行一次的 Cron Job。
    *   批量生成任务事务。
