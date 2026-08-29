import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  getAssignableMembers,
  getTaskComments,
  createComment,
  deleteComment
} from "../services/api";

import "./TaskBoard.css";


function TaskBoard() {
  const navigate = useNavigate();

  const { id: projectId } = useParams();

  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [openComments, setOpenComments] = useState(null);
  const [comments, setComments] = useState({});
  const [commentText, setCommentText] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);

  const [showForm, setShowForm] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [formData, setFormData] =
    useState({
      title: "",
      description: "",
      priority: "medium",
      due_date: "",
      assigned_to: ""
    });


  // ==========================================
  // LOAD DATA
  // ==========================================

  useEffect(() => {
    loadBoardData();
  }, [projectId]);


  const loadBoardData = async () => {
    setLoading(true);

    try {
      const [tasksData, membersData] =
        await Promise.all([
          getTasks(projectId),
          getAssignableMembers(projectId)
        ]);

      if (tasksData.success) {
        setTasks(tasksData.tasks || []);
      } else {
        setMessage(
          tasksData.message ||
          "Failed to load tasks"
        );
      }

      if (membersData.success) {
        setMembers(
          membersData.members || []
        );
      } else {
        console.error(
          membersData.message
        );
      }

    } catch (error) {
      console.error(
        "Task board load error:",
        error
      );

      setMessage(
        "Failed to load task board"
      );

    } finally {
      setLoading(false);
    }
  };


  // ==========================================
  // FORM CHANGE
  // ==========================================

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };


  // ==========================================
  // CREATE TASK
  // ==========================================

  const handleCreateTask =
    async (e) => {

      e.preventDefault();

      if (!formData.title.trim()) {
        setMessage(
          "Task title is required"
        );

        return;
      }

      setMessage("");

      const data =
        await createTask(
          projectId,
          formData
        );

      if (data.success) {

        setTasks((previousTasks) => [
          data.task,
          ...previousTasks
        ]);

        setFormData({
          title: "",
          description: "",
          priority: "medium",
          due_date: "",
          assigned_to: ""
        });

        setShowForm(false);

      } else {

        setMessage(
          data.message ||
          "Failed to create task"
        );

      }
    };


  // ==========================================
  // UPDATE TASK STATUS
  // ==========================================

  const handleStatusChange =
    async (task, newStatus) => {

      setMessage("");

      const data =
        await updateTask(
          task.id,
          {
            title: task.title,
            description:
              task.description,
            priority:
              task.priority,
            status:
              newStatus,
            due_date:
              task.due_date,
            assigned_to:
              task.assigned_to || ""
          }
        );

      if (data.success) {

        await loadBoardData();

      } else {

        setMessage(
          data.message ||
          "Failed to update task"
        );

      }
    };


  // ==========================================
  // UPDATE ASSIGNED MEMBER
  // ==========================================

  const handleAssignmentChange =
    async (
      task,
      assignedTo
    ) => {

      setMessage("");

      const data =
        await updateTask(
          task.id,
          {
            title: task.title,
            description:
              task.description,
            priority:
              task.priority,
            status:
              task.status,
            due_date:
              task.due_date,
            assigned_to:
              assignedTo
          }
        );

      if (data.success) {

        await loadBoardData();

      } else {

        setMessage(
          data.message ||
          "Failed to assign member"
        );

      }
    };


  // ==========================================
  // DELETE TASK
  // ==========================================

  const handleDelete =
    async (taskId) => {

      const confirmDelete =
        window.confirm(
          "Are you sure you want to delete this task?"
        );

      if (!confirmDelete) {
        return;
      }

      const data =
        await deleteTask(taskId);

      if (data.success) {

        setTasks(
          tasks.filter(
            (task) =>
              task.id !== taskId
          )
        );

      } else {

        setMessage(
          data.message ||
          "Failed to delete task"
        );

      }
    };

  // ==========================================
  // LOAD TASK COMMENTS
  // ==========================================

  const handleToggleComments = async (taskId) => {

    if (openComments === taskId) {
      setOpenComments(null);
      setCommentText("");
      return;
    }

    setOpenComments(taskId);
    setCommentText("");

    if (comments[taskId]) {
      return;
    }

    setCommentLoading(true);

    try {

      const data =
        await getTaskComments(taskId);

      if (data.success) {

        setComments((previous) => ({
          ...previous,
          [taskId]: data.comments || []
        }));

      } else {

        setMessage(
          data.message ||
          "Failed to load comments"
        );

      }

    } catch (error) {

      console.error(
        "Comments error:",
        error
      );

      setMessage(
        "Failed to load comments"
      );

    } finally {

      setCommentLoading(false);

    }
  };


  // ==========================================
  // ADD COMMENT
  // ==========================================

  const handleAddComment = async (taskId) => {

    if (!commentText.trim()) {
      return;
    }

    setCommentLoading(true);

    try {

      const data =
        await createComment(
          taskId,
          commentText.trim()
        );

      if (data.success) {

        setComments((previous) => ({
          ...previous,
          [taskId]: [
            data.comment,
            ...(previous[taskId] || [])
          ]
        }));

        setCommentText("");

      } else {

        setMessage(
          data.message ||
          "Failed to add comment"
        );

      }

    } catch (error) {

      console.error(
        "Add comment error:",
        error
      );

      setMessage(
        "Failed to add comment"
      );

    } finally {

      setCommentLoading(false);

    }
  };


  // ==========================================
  // DELETE COMMENT
  // ==========================================

  const handleDeleteComment = async (
    taskId,
    commentId
  ) => {

    const confirmed =
      window.confirm(
        "Delete this comment?"
      );

    if (!confirmed) {
      return;
    }

    const data =
      await deleteComment(commentId);

    if (data.success) {

      setComments((previous) => ({
        ...previous,
        [taskId]: (
          previous[taskId] || []
        ).filter(
          (comment) =>
            comment.id !== commentId
        )
      }));

    } else {

      setMessage(
        data.message ||
        "Failed to delete comment"
      );

    }
  };


  // ==========================================
  // RENDER TASKS
  // ==========================================

  const renderTasks = (status) => {

    const filteredTasks =
      tasks.filter(
        (task) =>
          task.status === status
      );

    if (
      filteredTasks.length === 0
    ) {
      return (
        <div className="empty-column">
          No tasks yet
        </div>
      );
    }

    return filteredTasks.map(
      (task) => (

        <div
          className="task-card"
          key={task.id}
        >

          <div className="task-card-top">

            <span
              className={
                `priority priority-${task.priority}`
              }
            >
              {task.priority}
            </span>

            <button
              className="task-delete-btn"
              onClick={() =>
                handleDelete(task.id)
              }
              title="Delete Task"
            >
              ×
            </button>

          </div>


          <h3>
            {task.title}
          </h3>


          {task.description && (

            <p>
              {task.description}
            </p>

          )}


          {task.due_date && (

            <small>
              📅 Due: {task.due_date}
            </small>

          )}


          <div className="task-assignment">

            <label>
              Assign to
            </label>

            <select
              value={
                task.assigned_to || ""
              }
              onChange={(e) =>
                handleAssignmentChange(
                  task,
                  e.target.value
                )
              }
            >

              <option value="">
                Unassigned
              </option>

              {members.map(
                (member) => (

                  <option
                    key={member.id}
                    value={member.id}
                  >
                    {member.name} (
                    {member.email})
                  </option>

                )
              )}

            </select>

          </div>


          {task.assigned_user_name && (

            <div className="assigned-user">

              👤 Assigned to:
              {" "}
              <strong>
                {task.assigned_user_name}
              </strong>

            </div>

          )}


          <div className="task-status">

            <label>
              Status
            </label>

            <select
              value={task.status}
              onChange={(e) =>
                handleStatusChange(
                  task,
                  e.target.value
                )
              }
            >

              <option value="todo">
                To Do
              </option>

              <option value="in_progress">
                In Progress
              </option>

              <option value="completed">
                Completed
              </option>

            </select>

          </div>
          {/* COMMENTS */}

          <button
            className="comments-toggle-btn"
            onClick={() =>
              handleToggleComments(task.id)
            }
          >
            💬 Comments
            {comments[task.id]
              ? ` (${comments[task.id].length})`
              : ""}
          </button>


          {openComments === task.id && (

            <div className="comments-section">

              <div className="comments-header">
                <strong>
                  Task Discussion
                </strong>
              </div>


              <div className="comments-list">

                {commentLoading &&
                  !comments[task.id] ? (

                  <div className="comments-loading">
                    Loading comments...
                  </div>

                ) : comments[task.id]?.length > 0 ? (

                  comments[task.id].map(
                    (comment) => (

                      <div
                        className="comment-item"
                        key={comment.id}
                      >

                        <div className="comment-avatar">
                          {(
                            comment.user_name ||
                            "U"
                          )
                            .charAt(0)
                            .toUpperCase()}
                        </div>


                        <div className="comment-content">

                          <div className="comment-top">

                            <strong>
                              {comment.user_name}
                            </strong>

                            <small>
                              {comment.created_at
                                ? new Date(
                                  comment.created_at
                                ).toLocaleString()
                                : ""}
                            </small>

                          </div>


                          <p>
                            {comment.content}
                          </p>


                          <button
                            className="comment-delete-btn"
                            onClick={() =>
                              handleDeleteComment(
                                task.id,
                                comment.id
                              )
                            }
                          >
                            Delete
                          </button>

                        </div>

                      </div>

                    )
                  )

                ) : (

                  <div className="no-comments">
                    No comments yet. Start the discussion.
                  </div>

                )}

              </div>


              <div className="comment-form">

                <textarea
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) =>
                    setCommentText(
                      e.target.value
                    )
                  }
                  rows="2"
                />

                <button
                  onClick={() =>
                    handleAddComment(task.id)
                  }
                  disabled={
                    commentLoading ||
                    !commentText.trim()
                  }
                >
                  {commentLoading
                    ? "Posting..."
                    : "Post Comment"}
                </button>

              </div>

            </div>

          )}

        </div>



      )
    );
  };




  if (loading) {

    return (

      <div className="task-board-page">

        <div className="loading-container">
          Loading task board...
        </div>

      </div>

    );
  }


  return (

    <div className="task-board-page">

      <div className="task-board-header">

        <button
          className="back-dashboard"
          onClick={() =>
            navigate(
              `/projects/${projectId}`
            )
          }
        >
          ← Back to Project
        </button>


        <div className="board-title-row">

          <div>

            <h1>
              Task Board
            </h1>

            <p>
              Organize, assign and track your project tasks.
            </p>

          </div>


          <button
            className="add-task-btn"
            onClick={() =>
              setShowForm(true)
            }
          >
            + Add Task
          </button>

        </div>

      </div>


      {message && (

        <div className="task-message">

          <span>
            {message}
          </span>

          <button
            onClick={() =>
              setMessage("")
            }
          >
            ×
          </button>

        </div>

      )}


      {showForm && (

        <div className="task-modal-overlay">

          <div className="task-modal">

            <div className="task-modal-header">

              <h2>
                Create New Task
              </h2>

              <button
                className="close-modal-btn"
                onClick={() =>
                  setShowForm(false)
                }
              >
                ×
              </button>

            </div>


            <form
              onSubmit={
                handleCreateTask
              }
            >

              <div className="form-group">

                <label>
                  Task Title *
                </label>

                <input
                  type="text"
                  name="title"
                  placeholder="e.g. Design Login Page"
                  value={
                    formData.title
                  }
                  onChange={
                    handleChange
                  }
                  required
                />

              </div>


              <div className="form-group">

                <label>
                  Description
                </label>

                <textarea
                  name="description"
                  placeholder="Describe the task..."
                  value={
                    formData.description
                  }
                  onChange={
                    handleChange
                  }
                />

              </div>


              <div className="task-form-row">

                <div className="form-group">

                  <label>
                    Priority
                  </label>

                  <select
                    name="priority"
                    value={
                      formData.priority
                    }
                    onChange={
                      handleChange
                    }
                  >

                    <option value="low">
                      Low
                    </option>

                    <option value="medium">
                      Medium
                    </option>

                    <option value="high">
                      High
                    </option>

                  </select>

                </div>


                <div className="form-group">

                  <label>
                    Due Date
                  </label>

                  <input
                    type="date"
                    name="due_date"
                    value={
                      formData.due_date
                    }
                    onChange={
                      handleChange
                    }
                  />

                </div>

              </div>


              <div className="form-group">

                <label>
                  Assign Member
                </label>

                <select
                  name="assigned_to"
                  value={
                    formData.assigned_to
                  }
                  onChange={
                    handleChange
                  }
                >

                  <option value="">
                    Unassigned
                  </option>

                  {members.map(
                    (member) => (

                      <option
                        key={member.id}
                        value={member.id}
                      >
                        {member.name} (
                        {member.email})
                      </option>

                    )
                  )}

                </select>

              </div>


              <div className="task-form-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() =>
                    setShowForm(false)
                  }
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="create-task-btn"
                >
                  Create Task
                </button>

              </div>

            </form>

          </div>

        </div>

      )}


      <div className="kanban-board">


        <div className="kanban-column todo-column">

          <div className="column-header">

            <h2>
              To Do
            </h2>

            <span>
              {
                tasks.filter(
                  (task) =>
                    task.status === "todo"
                ).length
              }
            </span>

          </div>

          <div className="task-list">

            {renderTasks("todo")}

          </div>

        </div>


        <div className="kanban-column progress-column">

          <div className="column-header">

            <h2>
              In Progress
            </h2>

            <span>
              {
                tasks.filter(
                  (task) =>
                    task.status ===
                    "in_progress"
                ).length
              }
            </span>

          </div>

          <div className="task-list">

            {renderTasks(
              "in_progress"
            )}

          </div>

        </div>


        <div className="kanban-column completed-column">

          <div className="column-header">

            <h2>
              Completed
            </h2>

            <span>
              {
                tasks.filter(
                  (task) =>
                    task.status ===
                    "completed"
                ).length
              }
            </span>

          </div>

          <div className="task-list">

            {renderTasks(
              "completed"
            )}

          </div>

        </div>

      </div>

    </div>
  );
}


export default TaskBoard;