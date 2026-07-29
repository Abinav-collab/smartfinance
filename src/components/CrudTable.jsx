// components/CrudTable.jsx
import ActionButtons from "./ActionButtons";

function CrudTable({
  columns,
  data,
  handleEdit,
  deleteItem,
}) {
  // Guard against undefined
  if (!columns || !Array.isArray(columns)) {
    return null;
  }

  const formatValue = (value, column) => {
    if (value === null || value === undefined) return "-";

    if (typeof value === "string" && value.includes("T")) {
      try {
        const date = new Date(value);
        return date.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
      } catch {
        return value;
      }
    }

    if (column?.prefix === "₹ ") {
      return `₹ ${Number(value).toLocaleString("en-IN")}`;
    }

    return value;
  };

  const getStatusClass = (value) => {
    if (!value) return "";
    const lower = String(value).toLowerCase();
    if (lower === "paid" || lower === "completed") return "status-badge paid";
    if (lower === "pending") return "status-badge pending";
    if (lower === "overdue") return "status-badge overdue";
    return "";
  };

  const isStatusColumn = (column) => {
    return column?.key === "status" || column?.key === "paymentStatus";
  };

  // Safe data access
  const safeData = Array.isArray(data) ? data : [];

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {safeData.length === 0 ? (
            <tr>
              <td colSpan={columns.length + 1}>
                <div className="empty-state">
                  <div className="empty-icon">📭</div>
                  <h3>No Data Available</h3>
                  <p>Add your first entry to get started.</p>
                </div>
              </td>
            </tr>
          ) : (
            safeData.map((item) => (
              <tr key={item._id || Math.random()}>
                {columns.map((column) => {
                  const value = item?.[column.key];
                  const formatted = formatValue(value, column);
                  const isStatus = isStatusColumn(column);
                  const isAmount = column?.prefix === "₹ ";

                  return (
                    <td key={column.key}>
                      {isStatus ? (
                        <span className={getStatusClass(value)}>
                          {formatted}
                        </span>
                      ) : isAmount ? (
                        <span className="amount">{formatted}</span>
                      ) : (
                        formatted
                      )}
                    </td>
                  );
                })}

                <ActionButtons
                  onEdit={() => handleEdit?.(item)}
                  onDelete={() => deleteItem?.(item._id)}
                />
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default CrudTable;