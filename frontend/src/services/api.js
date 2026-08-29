const API_URL = "http://localhost:5000/api";

// ============================
// HELPER
// ============================

const getToken = () => {
  return localStorage.getItem("token");
};

const authHeaders = () => {
  const token = getToken();

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };
};

// ============================
// AUTH API
// ============================

export const registerUser = async (userData) => {
  try {
    const response = await fetch(
      `${API_URL}/auth/register`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(userData)
      }
    );

    return await response.json();

  } catch (error) {
    console.error("Register error:", error);

    return {
      success: false,
      message: "Unable to connect to server"
    };
  }
};


export const loginUser = async (userData) => {
  try {
    const response = await fetch(
      `${API_URL}/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(userData)
      }
    );

    return await response.json();

  } catch (error) {
    console.error("Login error:", error);

    return {
      success: false,
      message: "Unable to connect to server"
    };
  }
};


// ============================
// PROJECT API
// ============================

export const createProject = async (projectData) => {
  try {
    const response = await fetch(
      `${API_URL}/projects`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(projectData)
      }
    );

    return await response.json();

  } catch (error) {
    console.error("Create project error:", error);

    return {
      success: false,
      message: "Failed to create project"
    };
  }
};


export const getProjects = async () => {
  try {
    const response = await fetch(
      `${API_URL}/projects`,
      {
        method: "GET",
        headers: authHeaders()
      }
    );

    return await response.json();

  } catch (error) {
    console.error("Get projects API error:", error);

    return {
      success: false,
      message: "Failed to load projects"
    };
  }
};


export const getProjectById = async (id) => {
  try {
    const response = await fetch(
      `${API_URL}/projects/${id}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      }
    );

    return await response.json();

  } catch (error) {
    console.error("Get project error:", error);

    return {
      success: false,
      message: "Failed to load project"
    };
  }
};


export const updateProject = async (
  id,
  projectData
) => {
  try {
    const response = await fetch(
      `${API_URL}/projects/${id}`,
      {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(projectData)
      }
    );

    return await response.json();

  } catch (error) {
    console.error("Update project error:", error);

    return {
      success: false,
      message: "Failed to update project"
    };
  }
};


export const deleteProject = async (id) => {
  try {
    const response = await fetch(
      `${API_URL}/projects/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      }
    );

    return await response.json();

  } catch (error) {
    console.error("Delete project error:", error);

    return {
      success: false,
      message: "Failed to delete project"
    };
  }
};


// ============================
// PROJECT MEMBERS API
// ============================

export const addProjectMember = async (
  projectId,
  email,
  role = "member"
) => {
  try {
    const token = getToken();

    const memberEmail =
      typeof email === "string"
        ? email.trim().toLowerCase()
        : email?.email
          ? String(email.email)
              .trim()
              .toLowerCase()
          : "";

    const memberRole =
      role === "manager"
        ? "manager"
        : "member";

    if (!memberEmail) {
      return {
        success: false,
        message: "Please enter a valid email address"
      };
    }

    const response = await fetch(
      `${API_URL}/projects/${projectId}/members`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          email: memberEmail,
          role: memberRole
        })
      }
    );

    const data = await response.json();

    console.log(
      "Add member request:",
      {
        projectId,
        email: memberEmail,
        role: memberRole
      }
    );

    console.log(
      "Add member response:",
      data
    );

    return data;

  } catch (error) {
    console.error("Add member error:", error);

    return {
      success: false,
      message:
        "Unable to add member. Please check the backend server."
    };
  }
};


export const getProjectMembers = async (
  projectId
) => {
  try {
    const response = await fetch(
      `${API_URL}/projects/${projectId}/members`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      }
    );

    return await response.json();

  } catch (error) {
    console.error(
      "Get members error:",
      error
    );

    return {
      success: false,
      message: "Failed to load project members"
    };
  }
};


export const removeProjectMember = async (
  projectId,
  userId
) => {
  try {
    const response = await fetch(
      `${API_URL}/projects/${projectId}/members/${userId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      }
    );

    return await response.json();

  } catch (error) {
    console.error(
      "Remove member error:",
      error
    );

    return {
      success: false,
      message:
        "Failed to remove project member"
    };
  }
};


// ============================
// TASK API
// ============================

export const createTask = async (
  projectId,
  taskData
) => {
  try {
    const response = await fetch(
      `${API_URL}/tasks/project/${projectId}`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(taskData)
      }
    );

    return await response.json();

  } catch (error) {
    console.error(
      "Create task error:",
      error
    );

    return {
      success: false,
      message: "Failed to create task"
    };
  }
};


export const getTasks = async (
  projectId
) => {
  try {
    const response = await fetch(
      `${API_URL}/tasks/project/${projectId}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      }
    );

    return await response.json();

  } catch (error) {
    console.error(
      "Get tasks error:",
      error
    );

    return {
      success: false,
      message: "Failed to load tasks"
    };
  }
};


export const updateTask = async (
  taskId,
  taskData
) => {
  try {
    const response = await fetch(
      `${API_URL}/tasks/${taskId}`,
      {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(taskData)
      }
    );

    return await response.json();

  } catch (error) {
    console.error(
      "Update task error:",
      error
    );

    return {
      success: false,
      message: "Failed to update task"
    };
  }
};


export const deleteTask = async (
  taskId
) => {
  try {
    const response = await fetch(
      `${API_URL}/tasks/${taskId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      }
    );

    return await response.json();

  } catch (error) {
    console.error(
      "Delete task error:",
      error
    );

    return {
      success: false,
      message: "Failed to delete task"
    };
  }
};


// ============================
// DASHBOARD API
// ============================

export const getDashboardStats = async () => {
  try {
    const response = await fetch(
      `${API_URL}/dashboard/stats`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      }
    );

    return await response.json();

  } catch (error) {
    console.error(
      "Dashboard API error:",
      error
    );

    return {
      success: false,
      message: "Failed to load dashboard data"
    };
  }
};


// ============================
// ASSIGNABLE MEMBERS API
// ============================

export const getAssignableMembers = async (
  projectId
) => {
  try {
    const response = await fetch(
      `${API_URL}/tasks/project/${projectId}/members`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      }
    );

    const data = await response.json();

    console.log(
      "Assignable members response:",
      data
    );

    return data;

  } catch (error) {
    console.error(
      "Get assignable members API error:",
      error
    );

    return {
      success: false,
      message:
        "Failed to load assignable members"
    };
  }
};

// ============================
// COMMENTS API
// ============================

export const getTaskComments = async (taskId) => {
  try {
    const response = await fetch(
      `${API_URL}/comments/task/${taskId}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      }
    );

    return await response.json();

  } catch (error) {
    console.error(
      "Get task comments error:",
      error
    );

    return {
      success: false,
      message: "Failed to load comments"
    };
  }
};


export const createComment = async (
  taskId,
  content
) => {
  try {
    const response = await fetch(
      `${API_URL}/comments`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          task_id: taskId,
          content
        })
      }
    );

    return await response.json();

  } catch (error) {
    console.error(
      "Create comment error:",
      error
    );

    return {
      success: false,
      message: "Failed to add comment"
    };
  }
};


export const deleteComment = async (
  commentId
) => {
  try {
    const response = await fetch(
      `${API_URL}/comments/${commentId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      }
    );

    return await response.json();

  } catch (error) {
    console.error(
      "Delete comment error:",
      error
    );

    return {
      success: false,
      message: "Failed to delete comment"
    };
  }
};