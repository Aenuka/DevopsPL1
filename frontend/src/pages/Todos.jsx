import { useEffect, useState } from "react";
import API from "../api/axios";

function Todos() {
  const [todos, setTodos] = useState([]);

  const [formData, setFormData] = useState({
    title: "",
    description: ""
  });

  const [editingTodo, setEditingTodo] = useState(null);
  const [error, setError] = useState("");

  const fetchTodos = async () => {
    try {
      const response = await API.get("/todos");
      setTodos(response.data);
    } catch (error) {
      setError("Failed to fetch todos");
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");

      if (editingTodo) {
        await API.put(`/todos/${editingTodo._id}`, formData);
        setEditingTodo(null);
      } else {
        await API.post("/todos", formData);
      }

      setFormData({
        title: "",
        description: ""
      });

      fetchTodos();
    } catch (error) {
      setError(error.response?.data?.message || "Something went wrong");
    }
  };

  const handleEdit = (todo) => {
    setEditingTodo(todo);

    setFormData({
      title: todo.title,
      description: todo.description || ""
    });
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/todos/${id}`);
      fetchTodos();
    } catch (error) {
      setError("Failed to delete todo");
    }
  };

  const toggleComplete = async (todo) => {
    try {
      await API.put(`/todos/${todo._id}`, {
        completed: !todo.completed
      });

      fetchTodos();
    } catch (error) {
      setError("Failed to update todo");
    }
  };

  return (
    <div className="container">
      <h1>My Todos</h1>

      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit} className="form">
        <input
          type="text"
          name="title"
          placeholder="Todo title"
          value={formData.title}
          onChange={handleChange}
        />

        <input
          type="text"
          name="description"
          placeholder="Todo description"
          value={formData.description}
          onChange={handleChange}
        />

        <button type="submit">
          {editingTodo ? "Update Todo" : "Add Todo"}
        </button>

        {editingTodo && (
          <button
            type="button"
            onClick={() => {
              setEditingTodo(null);
              setFormData({
                title: "",
                description: ""
              });
            }}
          >
            Cancel
          </button>
        )}
      </form>

      <div className="todo-list">
        {todos.length === 0 ? (
          <p>No todos found.</p>
        ) : (
          todos.map((todo) => (
            <div key={todo._id} className="todo-card">
              <h3 className={todo.completed ? "completed" : ""}>
                {todo.title}
              </h3>

              <p>{todo.description}</p>

              <p>
                Status: {todo.completed ? "Completed" : "Pending"}
              </p>

              <button onClick={() => toggleComplete(todo)}>
                {todo.completed ? "Mark Pending" : "Mark Complete"}
              </button>

              <button onClick={() => handleEdit(todo)}>
                Edit
              </button>

              <button onClick={() => handleDelete(todo._id)}>
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Todos;