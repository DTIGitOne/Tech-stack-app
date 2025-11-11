import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import axios from 'axios';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tenant, setTenant] = useState('acme');
  const [backend, setBackend] = useState('express');
  const [loading, setLoading] = useState(false);

  const apiUrl = backend === 'express' 
    ? 'http://localhost:3001/api' 
    : 'http://localhost:8000/api';

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${apiUrl}/tasks`, {
        headers: { 'X-Tenant-Id': tenant }
      });
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  }, [apiUrl, tenant]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      await axios.post(
        `${apiUrl}/tasks`,
        { title, description },
        { headers: { 'X-Tenant-Id': tenant } }
      );
      setTitle('');
      setDescription('');
      fetchTasks();
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`${apiUrl}/tasks/${id}`, {
        headers: { 'X-Tenant-Id': tenant }
      });
      fetchTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Multi-Tenant Task Manager</h1>
        
        <div className="controls">
          <div className="control-group">
            <label>Organization:</label>
            <select value={tenant} onChange={(e) => setTenant(e.target.value)}>
              <option value="acme">Damir</option>
              <option value="globex">MonetizeAD</option>
              <option value="initech">NASDAQ</option>
            </select>
          </div>

          <div className="control-group">
            <label>Backend:</label>
            <select value={backend} onChange={(e) => setBackend(e.target.value)}>
              <option value="express">Express (Node.js)</option>
              <option value="laravel">Laravel (PHP)</option>
            </select>
          </div>
        </div>

        <form onSubmit={addTask} className="task-form">
          <input
            type="text"
            placeholder="Task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button type="submit">Add Task</button>
        </form>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="tasks">
            <h2>Tasks for {tenant}</h2>
            {tasks.length === 0 ? (
              <p>No tasks yet. Add one above!</p>
            ) : (
              tasks.map((task) => (
                <div key={task.id} className="task">
                  <div className="task-content">
                    <h3>{task.title}</h3>
                    {task.description && <p>{task.description}</p>}
                  </div>
                  <button onClick={() => deleteTask(task.id)}>Delete</button>
                </div>
              ))
            )}
          </div>
        )}
      </header>
    </div>
  );
}

export default App;