// pages/Bills.jsx
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import CrudForm from "../components/CrudForm";
import CrudTable from "../components/CrudTable";
import useCrud from "../hooks/useCrud";
import "./Expenses.css";

const initialForm = {
  billName: "",
  amount: "",
  dueDate: "",
  status: "Pending",
};

const fields = [
  { name: "billName", type: "text", placeholder: "Bill Name", required: true },
  { name: "amount", type: "number", placeholder: "Amount", required: true },
  { name: "dueDate", type: "date", placeholder: "Due Date", required: true },
  { 
    name: "status", 
    type: "select", 
    placeholder: "Status",
    options: ["Pending", "Paid", "Overdue"],
    required: true 
  },
];

const columns = [
  { key: "billName", label: "Bill Name" },
  { key: "amount", label: "Amount", prefix: "₹ " },
  { key: "dueDate", label: "Due Date" },
  { key: "status", label: "Status" },
];

function Bills() {
  const crud = useCrud("/bills", initialForm);

  if (crud.loading && crud.items.length === 0) {
    return (
      <div className="dashboard">
        <Sidebar />
        <div className="main">
          <Navbar title="Bills" />
          <div className="expense-container">
            <h2>Bills</h2>
            <div className="loading-placeholder">
              <div className="spinner"></div>
              <p>Loading bills...</p>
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
          <Navbar title="Bills" />
          <div className="expense-container">
            <h2>Bills</h2>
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
        <Navbar title="Bills" />

        <div className="expense-container">
          <h2>Bills ({crud.items.length})</h2>

          <CrudForm
            fields={fields}
            form={crud.form}
            handleChange={crud.handleChange}
            editingId={crud.editingId}
            addItem={crud.addItem}
            updateItem={crud.updateItem}
            resetForm={crud.resetForm}
            addLabel="Add Bill"
            updateLabel="Update Bill"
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

export default Bills;