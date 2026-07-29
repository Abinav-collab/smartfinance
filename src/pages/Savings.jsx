// pages/Savings.jsx
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import CrudForm from "../components/CrudForm";
import CrudTable from "../components/CrudTable";
import useCrud from "../hooks/useCrud";
import "./Expenses.css";

const initialForm = {
  goalName: "",
  targetAmount: "",
  savedAmount: "",
  deadline: "",
};

const fields = [
  { name: "goalName", type: "text", placeholder: "Goal Name", required: true },
  { name: "targetAmount", type: "number", placeholder: "Target Amount", required: true },
  { name: "savedAmount", type: "number", placeholder: "Saved Amount", required: true },
  { name: "deadline", type: "date", placeholder: "Deadline", required: true },
];

const columns = [
  { key: "goalName", label: "Goal" },
  { key: "targetAmount", label: "Target", prefix: "₹ " },
  { key: "savedAmount", label: "Saved", prefix: "₹ " },
  { key: "deadline", label: "Deadline" },
];

function Savings() {
  const crud = useCrud("/savings", initialForm);

  if (crud.loading && crud.items.length === 0) {
    return (
      <div className="dashboard">
        <Sidebar />
        <div className="main">
          <Navbar title="Savings" />
          <div className="expense-container">
            <h2>Savings</h2>
            <div className="loading-placeholder">
              <div className="spinner"></div>
              <p>Loading savings goals...</p>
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
          <Navbar title="Savings" />
          <div className="expense-container">
            <h2>Savings</h2>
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
        <Navbar title="Savings" />

        <div className="expense-container">
          <h2>Savings ({crud.items.length})</h2>

          <CrudForm
            fields={fields}
            form={crud.form}
            handleChange={crud.handleChange}
            editingId={crud.editingId}
            addItem={crud.addItem}
            updateItem={crud.updateItem}
            resetForm={crud.resetForm}
            addLabel="Add Goal"
            updateLabel="Update Goal"
          />

          <CrudTable
            columns={columns}
            data={crud.items}
            handleEdit={crud.handleEdit}
            deleteItem={crud.deleteItem}
          />
        </div>
      </div>
    </div>
  );
}

export default Savings;