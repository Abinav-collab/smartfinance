// components/analytics/AnalyticsToolbar.jsx
function AnalyticsToolbar({
  dataset,
  setDataset,
  groupBy,
  setGroupBy,
}) {
  return (
    <div className="analytics-toolbar">
      <div className="toolbar-group">
        <label>Dataset</label>
        <select
          value={dataset}
          onChange={(e) => setDataset(e.target.value)}
        >
          <option value="expenses">💸 Expenses</option>
          <option value="income">💰 Income</option>
        </select>
      </div>

      <div className="toolbar-group">
        <label>Group By</label>
        <select
          value={groupBy}
          onChange={(e) => setGroupBy(e.target.value)}
        >
          <option value="category">📂 Category</option>
          <option value="month">📅 Month</option>
        </select>
      </div>
    </div>
  );
}

export default AnalyticsToolbar;