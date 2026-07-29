// pages/Income.jsx
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import CrudForm from "../components/CrudForm";
import CrudTable from "../components/CrudTable";
import useCrud from "../hooks/useCrud";
import "./Expenses.css";

const initialForm = {
  title: "",
  amount: "",
  source: "",
  date: "",
};

const fields = [
  { name: "title", type: "text", placeholder: "Title", required: true },
  { name: "amount", type: "number", placeholder: "Amount", required: true },
  { name: "source", type: "text", placeholder: "Source", required: true },
  { name: "date", type: "date", placeholder: "Date", required: true },
];

const columns = [
  { key: "title", label: "Title" },
  { key: "amount", label: "Amount", prefix: "₹ " },
  { key: "source", label: "Source" },
  { key: "date", label: "Date" },
];

function Income() {
  const crud = useCrud("/income", initialForm);

  if (crud.loading && crud.items.length === 0) {
    return (
      <div className="dashboard">
        <Sidebar />
        <div className="main">
          <Navbar title="Income" />
          <div className="expense-container">
            <h2>Income</h2>
            <div className="loading-placeholder">
              <div className="spinner"></div>
              <p>Loading income...</p>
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
          <Navbar title="Income" />
          <div className="expense-container">
            <h2>Income</h2>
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
        <Navbar title="Income" />

        <div className="expense-container">
          <h2>Income ({crud.items.length})</h2>

          <CrudForm
            fields={fields}
            form={crud.form}
            handleChange={crud.handleChange}
            editingId={crud.editingId}
            addItem={crud.addItem}
            updateItem={crud.updateItem}
            resetForm={crud.resetForm}
            addLabel="Add Income"
            updateLabel="Update Income"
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

export default Income;