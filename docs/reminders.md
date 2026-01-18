# 任务即将到期消息提醒功能规划

## 1. 数据模型扩展方案

需在 `Task` 表或新增 `TaskReminder` 表中添加字段。建议新增 `TaskReminder` 表以支持多个提醒规则。

```prisma
model TaskReminder {
  id        Int      @id @default(autoincrement())
  taskId    Int
  task      Task     @relation(fields: [taskId], references: [id])
  
  // 提醒类型：绝对时间 或 相对截止时间
  type      ReminderType // ABSOLUTE, RELATIVE_BEFORE_DUE
  
  // 触发时间（如果是绝对时间）
  triggerAt DateTime?
  
  // 相对时间偏移量（分钟），例如提前 1440 分钟（24小时）
  offsetMinutes Int?
  
  // 提醒状态
  status    ReminderStatus // PENDING, SENT, FAILED
  
  // 接收人（默认为执行人，可扩展）
  userId    Int
  
  createdAt DateTime @default(now())
}

enum ReminderType {
  ABSOLUTE
  RELATIVE_BEFORE_DUE
}

enum ReminderStatus {
  PENDING
  SENT
  FAILED
}
```

## 2. 业务流程

1.  **创建/更新任务时**：
    *   用户设置“截止前 24 小时提醒”。
    *   后端计算出具体的触发时间（`triggerAt`），存入 `TaskReminder` 表。
    *   若任务截止时间修改，需重新计算所有相关提醒的 `triggerAt`。

2.  **检测即将到期任务**：
    *   系统后台运行一个定时任务（Cron Job），每分钟（或每 5 分钟）执行一次。
    *   查询 `TaskReminder` 表中 `status = PENDING` 且 `triggerAt <= CurrentTime` 的记录。

3.  **触发提醒**：
    *   遍历查询到的提醒记录。
    *   根据用户设置的通知渠道（站内信、邮件、WebSocket 推送）发送消息。
    *   发送成功后，更新 `status = SENT`。

4.  **重复提醒规则**：
    *   若需要“每隔 1 小时提醒一次直到完成”，则在发送成功后，不标记为 SENT，而是更新 `triggerAt` 为下一小时，直到任务状态变为 DONE。

## 3. 核心服务设计

*   **Scheduler Service (定时任务服务)**：
    *   使用 `@nestjs/schedule` 或 `BullMQ` (Redis 延迟队列)。
    *   `BullMQ` 更优，因为它支持精确的延迟作业，无需轮询数据库。
    *   当创建提醒时，直接向 Bull 队列添加一个延迟 Job。

*   **Notification Service (消息推送服务)**：
    *   负责对接不同的触达渠道（Email Service, WebSocket Gateway）。
    *   实现模板渲染（“您的任务 {title} 即将到期”）。
