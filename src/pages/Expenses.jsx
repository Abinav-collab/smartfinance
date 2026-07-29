// pages/Expenses.jsx - Add budget check on expense add
import { useEffect } from "react";
import { useNotifications } from "../contexts/NotificationContext";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import CrudForm from "../components/CrudForm";
import CrudTable from "../components/CrudTable";
import useCrud from "../hooks/useCrud";
import "./Expenses.css";

const initialForm = {
  title: "",
  amount: "",
  category: "",
  date: "",
};

const fields = [
  { name: "title", type: "text", placeholder: "Title", required: true },
  { name: "amount", type: "number", placeholder: "Amount", required: true },
  { name: "category", type: "text", placeholder: "Category", required: true },
  { name: "date", type: "date", placeholder: "Date", required: true },
];

const columns = [
  { key: "title", label: "Title" },
  { key: "amount", label: "Amount", prefix: "₹ " },
  { key: "category", label: "Category" },
  { key: "date", label: "Date" },
];

function Expenses() {
  const crud = useCrud("/expenses", initialForm);
  const { checkBudgets, addNotification } = useNotifications();

  // Check budgets on load
  useEffect(() => {
    checkBudgets();
  }, []);

  // Override addItem to check budgets after adding expense
  const handleAddItem = async (e) => {
    e.preventDefault();
    await crud.addItem(e);
    // Check budgets after adding expense
    setTimeout(() => checkBudgets(), 500);
  };

  // Override deleteItem to check budgets after deleting expense
  const handleDeleteItem = async (id) => {
    await crud.deleteItem(id);
    // Check budgets after deleting expense
    setTimeout(() => checkBudgets(), 500);
  };

  // Show notification when expense is added
  const handleAddWithNotification = async (e) => {
    e.preventDefault();
    try {
      const result = await crud.addItem(e);
      if (result) {
        addNotification({
          type: "success",
          title: "✅ Expense Added",
          message: `${result.title || "Expense"} of ₹${result.amount?.toLocaleString()} has been added.`,
        });
      }
    } catch (err) {
      addNotification({
        type: "error",
        title: "❌ Failed to Add Expense",
        message: err.message || "Something went wrong",
      });
    }
  };

  if (crud.loading && crud.items.length === 0) {
    return (
      <div className="dashboard">
        <Sidebar />
        <div className="main">
          <Navbar title="Expenses" />
          <div className="expense-container">
            <h2>Expenses</h2>
            <div className="loading-placeholder">
              <div className="spinner"></div>
              <p>Loading expenses...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (crud.error) {
    return (
      <div className="dashboard">
        <Sidebar />
        <div className="main">
          <Navbar title="Expenses" />
          <div className="expense-container">
            <h2>Expenses</h2>
            <div className="error-state">
              <span className="error-icon">⚠️</span>
              <h3>Error Loading Data</h3>
              <p>{crud.error}</p>
              <button onClick={crud.fetchItems} className="retry-btn">
                🔄 Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <Sidebar />
      <div className="main">
        <Navbar title="Expenses" />

        <div className="expense-container">
          <h2>Expenses ({crud.items.length})</h2>

          <CrudForm
            fields={fields}
            form={crud.form}
            handleChange={crud.handleChange}
            editingId={crud.editingId}
            addItem={handleAddWithNotification}
            updateItem={crud.updateItem}
            resetForm={crud.resetForm}
            addLabel="Add Expense"
            updateLabel="Update Expense"
          />

          <CrudTable
            columns={columns}
            data={crud.items}
            handleEdit={crud.handleEdit}
            deleteItem={handleDeleteItem}
          />
        </div>
      </div>
    </div>
  );
}

export default Expenses;