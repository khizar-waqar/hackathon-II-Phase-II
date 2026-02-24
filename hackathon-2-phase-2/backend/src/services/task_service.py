from sqlmodel import Session, select
from ..models.task import Task, TaskCreate, TaskUpdate
from typing import List, Optional

class TaskService:
    """Service class for task-related operations"""

    @classmethod
    def create_task_item(cls, database_session: Session, task_data: TaskCreate, user_id: str) -> Task:
        """Create a new task for a specific user"""
        task_entity = Task(**task_data.model_dump(), user_id=user_id)
        database_session.add(task_entity)
        database_session.commit()
        database_session.refresh(task_entity)
        return task_entity

    @classmethod
    def fetch_task_by_id(cls, database_session: Session, task_id: int, user_id: str) -> Task:
        """Retrieve a specific task by ID for a specific user"""
        query_statement = select(Task).where(Task.id == task_id, Task.user_id == user_id)
        return database_session.exec(query_statement).first()

    @classmethod
    def fetch_all_tasks(cls, database_session: Session, user_id: str, skip: int = 0, limit: int = 100) -> List[Task]:
        """Retrieve all tasks for a specific user with pagination"""
        query_statement = select(Task).where(Task.user_id == user_id).offset(skip).limit(limit)
        return database_session.exec(query_statement).all()

    @classmethod
    def update_task_item(cls, database_session: Session, task_id: int, task_update_data: TaskUpdate, user_id: str) -> Optional[Task]:
        """Update a specific task for a specific user"""
        task_entity = cls.fetch_task_by_id(database_session, task_id, user_id)
        if not task_entity:
            return None

        update_fields = task_update_data.model_dump(exclude_unset=True)
        for field_name, field_value in update_fields.items():
            setattr(task_entity, field_name, field_value)

        database_session.add(task_entity)
        database_session.commit()
        database_session.refresh(task_entity)
        return task_entity

    @classmethod
    def remove_task_item(cls, database_session: Session, task_id: int, user_id: str) -> bool:
        """Delete a specific task for a specific user"""
        task_entity = cls.fetch_task_by_id(database_session, task_id, user_id)
        if not task_entity:
            return False

        database_session.delete(task_entity)
        database_session.commit()
        return True

    @classmethod
    def fetch_tasks_by_status(cls, database_session: Session, user_id: str, status: str) -> List[Task]:
        """Retrieve tasks for a user filtered by status"""
        query_statement = select(Task).where(Task.user_id == user_id, Task.status == status)
        return database_session.exec(query_statement).all()
