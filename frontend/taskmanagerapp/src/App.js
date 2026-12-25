
import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

function App() {
  const [tasks, setTasks] = useState([]);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "Pending",
    priority: "Medium",
    dueDate: ""
  });

  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API}/tasks`);
      setTasks(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addTask = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${API}/tasks`, form);
      setForm({
        title: "",
        description: "",
        status: "Pending",
        priority: "Medium",
        dueDate: ""
      });
      setShowForm(false);
      fetchTasks();
    } catch (error) {
      alert("Unable to add task");
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API}/tasks/${id}`);
      fetchTasks();
    } catch (error) {
      alert("Unable to delete task");
    }
  };

  return (
    <div className="app-container">
      <h1>Task Manager App</h1>
      <h2>TaskDashboard</h2>

      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Description</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Due Date</th>
            <th>Created At</th>
            <th>Updated At</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {tasks.map((task) => (
            <tr key={task._id}>
              <td>{task.title}</td>
              <td>{task.description}</td>
              <td>{task.status}</td>
              <td>{task.priority}</td>
              <td>{task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : ""}</td>
              <td>{task.createdAt ? new Date(task.createdAt).toLocaleString() : ""}</td>
              <td>{task.updatedAt ? new Date(task.updatedAt).toLocaleString() : ""}</td>
              <td>
                <button onClick={() => deleteTask(task._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="add-button">
        <button onClick={() => setShowForm(!showForm)}>
          {showForm ? "Close" : "Add Task"}
        </button>
      </div>

      {showForm && (
        <form className="task-form" onSubmit={addTask}>
          <h3>Add Task</h3>

          <input
            name="title"
            placeholder="Title"
            value={form.title}
            onChange={handleChange}
            required
          />

          <input
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
          />

          <select name="status" value={form.status} onChange={handleChange}>
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>

          <select name="priority" value={form.priority} onChange={handleChange}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>

          <input
            type="date"
            name="dueDate"
            value={form.dueDate}
            onChange={handleChange}
          />

          <button type="submit">Save Task</button>
        </form>
      )}
    </div>
  );
}

export default App;
