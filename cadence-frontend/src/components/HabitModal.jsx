import { useState } from "react";
import Modal, { ModalClose } from "./Modal";

export default function HabitModal({ habit, categories, onClose, onSave, busy }) {
  const [name, setName] = useState(habit?.name || "");
  const [description, setDescription] = useState(habit?.description || "");
  const [categoryId, setCategoryId] = useState(habit?.categoryId ?? "");
  const [error, setError] = useState("");

  const submit = (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setError("Give your habit a name.");
      return;
    }
    onSave({
      name: name.trim(),
      description: description.trim(),
      categoryId: categoryId === "" ? null : Number(categoryId),
    });
  };

  return (
    <Modal onClose={onClose} labelledBy="habit-modal-title">
      <div className="modal-head">
        <div>
          <h3 id="habit-modal-title">{habit ? "Edit habit" : "New habit"}</h3>
          <p>
            {habit
              ? "Small adjustments compound."
              : "Start with something you can do on a bad day."}
          </p>
        </div>
        <ModalClose onClose={onClose} />
      </div>
      <form onSubmit={submit}>
        <div className="modal-body">
          {error && <div className="auth-error">{error}</div>}
          <div className="field">
            <label htmlFor="habit-name">Habit name</label>
            <input
              id="habit-name"
              className="input"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              placeholder="e.g. Read 10 pages"
              maxLength={100}
              autoFocus
            />
          </div>
          <div className="field">
            <label htmlFor="habit-description">
              Description <span className="muted">(optional)</span>
            </label>
            <textarea
              id="habit-description"
              className="input textarea"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="A short note about why this matters."
              maxLength={500}
            />
          </div>
          <div className="field">
            <label htmlFor="habit-category">Category</label>
            <select
              id="habit-category"
              className="select"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              <option value="">No category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="modal-foot">
          <button type="button" className="btn-plain" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={busy}
            style={{ padding: "0 20px" }}
          >
            {busy ? "Saving…" : habit ? "Save changes" : "Create habit"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
