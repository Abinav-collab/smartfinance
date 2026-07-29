// components/ActionButtons.jsx
import { FaEdit, FaTrash } from "react-icons/fa";

function ActionButtons({ onEdit, onDelete }) {
  return (
    <td className="action-buttons">
      <button type="button" className="edit-btn" onClick={onEdit}>
        <FaEdit /> Edit
      </button>

      <button type="button" className="delete-btn" onClick={onDelete}>
        <FaTrash /> Delete
      </button>
    </td>
  );
}

export default ActionButtons;