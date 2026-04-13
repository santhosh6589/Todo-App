import React, { useEffect, useState } from "react";
import "./App.css";

const API = "http://127.0.0.1:8000/api";

function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "personal"
  });
  const [editingId, setEditingId] = useState(null);
  const [authForm, setAuthForm] = useState({
    username: "",
    password: ""
  });
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    const res = await fetch(`${API}/tasks/`, {
      credentials: "include"
    });

    if (res.ok) {
      const data = await res.json();
      setTasks(data);
      setIsLoggedIn(true);
    } else {
      setIsLoggedIn(false);
    }
  };

  const handleRegister = async () => {
    const res = await fetch(`${API}/register/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(authForm),
      credentials: "include"
    });
    const data = await res.json();
    setMessage(data.message || data.error);
  };

  const handleLogin = async () => {
    const res = await fetch(`${API}/login/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(authForm),
      credentials: "include"
    });
    const data = await res.json();
    setMessage(data.message || data.error);
    if (res.ok) {
      setIsLoggedIn(true);
      fetchTasks();
    }
  };

  const handleLogout = async () => {
    await fetch(`${API}/logout/`, {
      credentials: "include"
    });
    setIsLoggedIn(false);
    setTasks([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (editingId) {
      await fetch(`${API}/tasks/update/${editingId}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        credentials: "include"
      });
      setEditingId(null);
    } else {
      await fetch(`${API}/tasks/add/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        credentials: "include"
      });
    }

    setForm({ title: "", description: "", category: "personal" });
    fetchTasks();
  };

  const handleEdit = (task) => {
    setForm({
      title: task.title,
      description: task.description,
      category: task.category
    });
    setEditingId(task.id);
  };

  const handleDelete = async (id) => {
    await fetch(`${API}/tasks/delete/${id}/`, {
      method: "DELETE",
      credentials: "include"
    });
    fetchTasks();
  };

  const toggleComplete = async (task) => {
    await fetch(`${API}/tasks/update/${task.id}/`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...task,
        is_completed: !task.is_completed
      }),
      credentials: "include"
    });
    fetchTasks();
  };

  if (!isLoggedIn) {
    return (
      <div className="container">
        <h1>To-Do List App</h1>
        <input
          type="text"
          placeholder="Username"
          value={authForm.username}
          onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
        />
        <input
          type="password"
          placeholder="Password"
          value={authForm.password}
          onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
        />
        <div>
          <button onClick={handleRegister}>Register</button>
          <button onClick={handleLogin}>Login</button>
        </div>
        <p>{message}</p>
      </div>
    );
  }

  return (
    <div className="container">
      <h1>To-Do List App</h1>
      <button onClick={handleLogout}>Logout</button>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Task title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        >
          <option value="work">Work</option>
          <option value="personal">Personal</option>
          <option value="study">Study</option>
        </select>
        <button type="submit">
          {editingId ? "Update Task" : "Add Task"}
        </button>
      </form>

      <ul>
        {tasks.map((task) => (
          <li key={task.id} className={task.is_completed ? "completed" : ""}>
            <h3>{task.title}</h3>
            <p>{task.description}</p>
            <small>{task.category}</small>
            <div>
              <button onClick={() => toggleComplete(task)}>
                {task.is_completed ? "Mark Pending" : "Mark Complete"}
              </button>
              <button onClick={() => handleEdit(task)}>Edit</button>
              <button onClick={() => handleDelete(task.id)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
