import React, { useState, useEffect } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import "./App.css";

function App() {
  // State
  const [transactions, setTransactions] = useState([]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("income");
  const [category, setCategory] = useState("General");
  const [editingId, setEditingId] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  // Load from localStorage
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("transactions")) || [];
      setTransactions(saved);
      const savedTheme = localStorage.getItem("darkMode") === "true";
      setDarkMode(savedTheme);
    } catch {
      setTransactions([]);
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  // Add or edit transaction
  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      setTransactions(
        transactions.map((t) =>
          t.id === editingId
            ? { ...t, description, amount: parseFloat(amount), type, category }
            : t
        )
      );
      setEditingId(null);
    } else {
      const newTransaction = {
        id: Date.now(),
        description,
        amount: parseFloat(amount),
        type,
        category,
      };
      setTransactions([...transactions, newTransaction]);
    }
    setDescription("");
    setAmount("");
    setType("income");
    setCategory("General");
  };

  // Delete transaction
  const handleDelete = (id) =>
    setTransactions(transactions.filter((t) => t.id !== id));

  // Edit transaction
  const handleEdit = (t) => {
    setDescription(t.description);
    setAmount(t.amount);
    setType(t.type);
    setCategory(t.category);
    setEditingId(t.id);
  };

  // Summary
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const expenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
  const balance = income - expenses;

  // Pie chart data
  const pieData = [
    { name: "Income", value: income },
    { name: "Expenses", value: expenses },
  ];
  const pieColors = ["#4CAF50", "#F44336"];

  // Bar chart by category
  const categories = [...new Set(transactions.map((t) => t.category))];
  const barData = categories.map((cat) => {
    const incomeSum = transactions
      .filter((t) => t.type === "income" && t.category === cat)
      .reduce((sum, t) => sum + t.amount, 0);
    const expenseSum = transactions
      .filter((t) => t.type === "expense" && t.category === cat)
      .reduce((sum, t) => sum + t.amount, 0);
    return { category: cat, income: incomeSum, expense: expenseSum };
  });

  return (
    <div className={`container ${darkMode ? "dark" : ""}`}>
      {/* Toggle button */}
      <div className="theme-toggle">
        <button onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "🌙 Dark Mode" : "☀️ Light Mode"}
        </button>
      </div>

      <h1>Finance Tracker</h1>

      {/* Summary Cards */}
      <div className="summary">
        <div className="card">
          <h3>Total Balance</h3>
          <p>${balance.toFixed(2)}</p>
        </div>
        <div className="card">
          <h3>Total Income</h3>
          <p>${income.toFixed(2)}</p>
        </div>
        <div className="card">
          <h3>Total Expenses</h3>
          <p>${expenses.toFixed(2)}</p>
        </div>
      </div>

      {/* Transaction Form */}
      <form onSubmit={handleSubmit} className="transaction-form">
        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <input
          type="text"
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
        <button type="submit">
          {editingId ? "Update" : "Add"} Transaction
        </button>
      </form>

      {/* Transaction List */}
      <ul className="transaction-list">
        {transactions.map((t) => (
          <li key={t.id} className={t.type}>
            <span>
              {t.description} ({t.category})
            </span>
            <span>${t.amount}</span>
            <div>
              <button onClick={() => handleEdit(t)}>Edit</button>
              <button onClick={() => handleDelete(t.id)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>

      {/* Reports */}
      <h2>Reports</h2>
      <div className="charts">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              cx="50%"
              cy="50%"
              outerRadius="80%"
              label
            >
              {pieData.map((entry, index) => (
                <Cell key={index} fill={pieColors[index]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="category" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="income" fill="#4CAF50" />
            <Bar dataKey="expense" fill="#F44336" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default App;
