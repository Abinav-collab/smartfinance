// components/CrudForm.jsx
import { FaPlus, FaPen, FaTimes } from "react-icons/fa";

function CrudForm({
  fields,
  form,
  handleChange,
  editingId,
  addItem,
  updateItem,
  resetForm,
  addLabel,
  updateLabel,
}) {
  // Guard against undefined fields
  if (!fields || !Array.isArray(fields)) {
    return null;
  }

  return (
    <form
      className="expense-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (editingId) {
          updateItem(e);
        } else {
          addItem(e);
        }
      }}
    >
      {fields.map((field) => {
        // Guard against undefined field
        if (!field || !field.name) return null;
        
        return (
          <div className="form-group" key={field.name}>
            <label htmlFor={field.name}>
              {field.placeholder || field.name}
            </label>
            
            {field.type === "select" ? (
              <select
                id={field.name}
                name={field.name}
                value={form?.[field.name] || ""}
                onChange={handleChange}
                required={field.required !== false}
              >
                <option value="">Select {field.placeholder || field.name}</option>
                {field.options?.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id={field.name}
                type={field.type || "text"}
                name={field.name}
                placeholder={`Enter ${(field.placeholder || field.name).toLowerCase()}`}
                value={form?.[field.name] || ""}
                onChange={handleChange}
                required={field.required !== false}
                step={field.type === "number" ? "0.01" : undefined}
              />
            )}
          </div>
        );
      })}

      <div className="form-actions">
        <button type="submit" className="submit-btn">
          {editingId ? (
            <>
              <FaPen /> {updateLabel || "Update"}
            </>
          ) : (
            <>
              <FaPlus /> {addLabel || "Add"}
            </>
          )}
        </button>

        {editingId && (
          <button type="button" className="cancel-btn" onClick={resetForm}>
            <FaTimes /> Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default CrudForm;