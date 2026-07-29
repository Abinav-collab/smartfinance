// pages/Budget.jsx - Add alert trigger
import { useEffect } from "react";
import { useNotifications } from "../contexts/NotificationContext";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import CrudForm from "../components/CrudForm";
import CrudTable from "../components/CrudTable";
import useCrud from "../hooks/useCrud";
import "./Expenses.css";

const initialForm = {
  category: "",
  limit: "",
  month: "",
};

const fields = [
  { name: "category", type: "text", placeholder: "Category", required: true },
  { name: "limit", type: "number", placeholder: "Limit", required: true },
  { name: "month", type: "text", placeholder: "Month (e.g. January)", required: true },
];

const columns = [
  { key: "category", label: "Category" },
  { key: "limit", label: "Limit", prefix: "₹ " },
  { key: "month", label: "Month" },
];

function Budget() {
  const crud = useCrud("/budgets", initialForm);
  const { checkBudgets, addNotification } = useNotifications();

  useEffect(() => {
    // Check budgets when component loads
    checkBudgets();
  }, []);

  // Override addItem to check budgets after adding
  const handleAddItem = async (e) => {
    e.preventDefault();
    await crud.addItem(e);
    // Check budgets after adding
    setTimeout(() => checkBudgets(), 500);
  };

  // Override deleteItem to check budgets after deleting
  const handleDeleteItem = async (id) => {
    await crud.deleteItem(id);
    // Check budgets after deleting
    setTimeout(() => checkBudgets(), 500);
  };

  if (crud.loading && crud.items.length === 0) {
    return (
      <div className="dashboard">
        <Sidebar />
        <div className="main">
          <Navbar title="Budget" />
          <div className="expense-container">
            <h2>Budget</h2>
            <div className="loading-placeholder">
              <div className="spinner"></div>
              <p>Loading budgets...</p>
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
          <Navbar title="Budget" />
          <div className="expense-container">
            <h2>Budget</h2>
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
        <Navbar title="Budget" />

        <div className="expense-container">
          <h2>Budget ({crud.items.length})</h2>

          <CrudForm
            fields={fields}
            form={crud.form}
            handleChange={crud.handleChange}
            editingId={crud.editingId}
            addItem={handleAddItem}
            updateItem={crud.updateItem}
            resetForm={crud.resetForm}
            addLabel="Add Budget"
            updateLabel="Update Budget"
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

export default Budget;