from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from enum import Enum


class StatusEnum(str, Enum):
    todo = "todo"
    in_progress = "in_progress"
    done = "done"


class PriorityEnum(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"


# Task schemas 

class TaskBase(BaseModel):
    title: str
    description: str = ""
    status: StatusEnum = StatusEnum.todo
    priority: PriorityEnum = PriorityEnum.medium
    due_date: Optional[datetime] = None


class TaskCreate(TaskBase):
    project_id: int


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[StatusEnum] = None
    priority: Optional[PriorityEnum] = None
    due_date: Optional[datetime] = None


class TaskOut(TaskBase):
    id: int
    project_id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# Project schemas 

class ProjectBase(BaseModel):
    name: str
    description: str = ""
    color: str = "#6366f1"


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    color: Optional[str] = None


class ProjectOut(ProjectBase):
    id: int
    created_at: datetime
    updated_at: datetime
    task_count: int = 0
    completed_count: int = 0

    model_config = {"from_attributes": True}


class ProjectDetail(ProjectOut):
    tasks: list[TaskOut] = []
