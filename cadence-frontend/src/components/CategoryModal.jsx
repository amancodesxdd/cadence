import { useState } from "react";
import Modal, { ModalClose } from "./Modal";
import { Check, Close, Edit, Plus, Trash } from "./Icons";
import { plural } from "../utils";

export default function CategoryModal({
  categories,
  onClose,
  onCreate,
  onRename,
  onDelete,
  busy,
}) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [confirmId, setConfirmId] = useState(null);

  const add = async (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setError("Give the category a name.");
      return;
    }
    try {
      await onCreate(name.trim());
      setName("");
      setError("");
    } catch {
      /* the parent already surfaces the error */
    }
  };

  const startEdit = (category) => {
    setEditingId(category.id);
    setEditName(category.name);
  };

  const saveEdit = async (category) => {
    if (!editName.trim()) return;
    try {
      await onRename(category.id, editName.trim());
      setEditingId(null);
    } catch {
      /* keep editing so the person can fix it */
    }
  };

  return (
    <Modal onClose={onClose} labelledBy="category-modal-title">
      <div className="modal-head">
        <div>
          <h3 id="category-modal-title">Categories</h3>
          <p>Group habits by area of life. Keep it light.</p>
        </div>
        <ModalClose onClose={onClose} />
      </div>

      <div className="modal-body">
        <form className="cat-add-row" onSubmit={add}>
          <input
            className="input"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
            placeholder="New category name"
            maxLength={50}
            aria-label="New category name"
          />
          <button type="submit" className="btn btn-primary btn-sm" disabled={busy} style={{ padding: "0 18px" }}>
            <Plus size={14} /> Add
          </button>
        </form>
        {error && <div className="auth-error" style={{ marginTop: -8 }}>{error}</div>}

        {categories.length === 0 ? (
          <p className="confirm-copy">
            No categories yet. Add one above — “Health”, “Work”, “Mind” are good places to start.
          </p>
        ) : (
          <div className="cat-manage">
            {categories.map((category) => (
              <div className="cat-manage-row" key={category.id}>
                <span className="cat-swatch" />
                {editingId === category.id ? (
                  <>
                    <input
                      className="cat-manage-input"
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") saveEdit(category);
                        if (event.key === "Escape") setEditingId(null);
                      }}
                      autoFocus
                      maxLength={50}
                    />
                    <div className="cat-manage-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => saveEdit(category)}
                        aria-label="Save category"
                      >
                        <Check size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => setEditingId(null)}
                        aria-label="Cancel edit"
                      >
                        <Close size={15} />
                      </button>
                    </div>
                  </>
                ) : confirmId === category.id ? (
                  <>
                    <span className="cat-manage-name">Delete “{category.name}”?</span>
                    <div className="cat-manage-actions">
                      <button
                        type="button"
                        className="btn-plain btn-danger"
                        style={{ height: 34, padding: "0 12px", fontSize: 12 }}
                        onClick={() => {
                          setConfirmId(null);
                          onDelete(category.id);
                        }}
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => setConfirmId(null)}
                        aria-label="Cancel delete"
                      >
                        <Close size={15} />
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="cat-manage-name">{category.name}</span>
                    <span className="cat-count">{plural(category.habitCount || 0, "habit")}</span>
                    <div className="cat-manage-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => startEdit(category)}
                        aria-label={`Rename ${category.name}`}
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        onClick={() => setConfirmId(category.id)}
                        aria-label={`Delete ${category.name}`}
                      >
                        <Trash size={14} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="modal-foot">
        <span className="mono" style={{ color: "var(--muted)", fontSize: 9 }}>
          {plural(categories.length, "category", "categories")}
        </span>
        <button type="button" className="btn-plain" onClick={onClose} style={{ marginLeft: "auto" }}>
          Done
        </button>
      </div>
    </Modal>
  );
}
