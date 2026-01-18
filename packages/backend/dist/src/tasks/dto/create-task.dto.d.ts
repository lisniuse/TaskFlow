export declare class CreateTaskDto {
    title: string;
    description?: string;
    dueDate?: string;
    teamId: number;
    parentTaskId?: number;
    assigneeIds?: number[];
    followerIds?: number[];
}
