import { useState, useEffect } from "react";
import { adminRequest } from "./adminApi";
import "./AdminManagement.css";

function AdminCrud({
  title,
  endpoint,
  idField,
  fields,
  columns,
  initialForm
}) {

  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ ...initialForm });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function fetchItems() {

    setLoading(true);

    try {

      const data = await adminRequest(endpoint);

      setItems(data);

    } catch (error) {

      setError(error.message);

    } finally {

      setLoading(false);
    }
  }

  useEffect(() => {
    fetchItems();
  }, [endpoint]);


  function openAddForm() {

    setForm({ ...initialForm });
    setEditingId(null);
    setShowForm(true);
    setError("");
    setMessage("");
  }


  function openEditForm(item) {

    const updatedForm = {};

    fields.forEach((field) => {

      const value = item[field.name];

      updatedForm[field.name] =
        field.type === "checkbox"
          ? Boolean(value)
          : value ?? "";

    });

    setForm(updatedForm);
    setEditingId(item[idField]);
    setShowForm(true);
    setError("");
    setMessage("");
  }


  function closeForm() {

    setShowForm(false);
    setEditingId(null);
    setForm({ ...initialForm });
  }


  function handleChange(e) {

    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));
  }


  async function handleSubmit(e) {

    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {

      const payload = { ...form };

      fields.forEach((field) => {

        if (field.type === "number" || field.numeric) {

          payload[field.name] =
            form[field.name] === ""
              ? null
              : Number(form[field.name]);
        }

      });

      const isEditing = editingId !== null;

      const result = await adminRequest(
        isEditing
          ? `${endpoint}/${editingId}`
          : endpoint,
        {
          method: isEditing ? "PUT" : "POST",
          body: JSON.stringify(payload)
        }
      );

      setMessage(result.message);

      closeForm();

      await fetchItems();

    } catch (error) {

      setError(error.message);

    } finally {

      setSaving(false);
    }
  }


  async function deleteItem(id) {

    if (!window.confirm(
      "Are you sure you want to delete this item?"
    )) {
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {

      const result = await adminRequest(
        `${endpoint}/${id}`,
        {
          method: "DELETE"
        }
      );

      setMessage(result.message);

      await fetchItems();

    } catch (error) {

      setError(error.message);

    } finally {

      setSaving(false);
    }
  }


  const filteredItems = items.filter((item) => {

    return Object.values(item)
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase());

  });


  return (

    <div className="admin-management">

      <div className="admin-toolbar">

        <input
          type="search"
          placeholder={`Search ${title.toLowerCase()}...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          className="admin-primary-btn"
          onClick={openAddForm}
          disabled={saving || showForm}
        >
          + Add New
        </button>

      </div>

      {error && (
        <div className="admin-error">
          {error}
        </div>
      )}

      {message && (
        <div className="admin-success">
          {message}
        </div>
      )}

      {showForm && (

        <div className="admin-form-card">

          <h2>
            {editingId !== null
              ? "Edit Item"
              : "Add New Item"}
          </h2>

          <form onSubmit={handleSubmit}>

            <fieldset disabled={saving}>

              <div className="admin-form-grid">

                {fields.map((field) => (

                  <div
                    className={`admin-form-field ${
                      field.type === "textarea"
                        ? "full-width"
                        : ""
                    }`}
                    key={field.name}
                  >

                    <label htmlFor={field.name}>
                      {field.label}
                    </label>

                    {field.type === "textarea" ? (

                      <textarea
                        id={field.name}
                        name={field.name}
                        value={form[field.name] ?? ""}
                        onChange={handleChange}
                        rows={4}
                        required={field.required}
                      />

                    ) : field.type === "select" ? (

                      <select
                        id={field.name}
                        name={field.name}
                        value={form[field.name] ?? ""}
                        onChange={handleChange}
                        required={field.required}
                        disabled={
                          editingId !== null &&
                          field.disableOnEdit
                        }
                      >

                        <option value="">
                          Select {field.label}
                        </option>

                        {field.options.map((option) => (

                          <option
                            key={option.value}
                            value={option.value}
                          >
                            {option.label}
                          </option>

                        ))}

                      </select>

                    ) : field.type === "checkbox" ? (

                      <input
                        id={field.name}
                        type="checkbox"
                        name={field.name}
                        checked={Boolean(form[field.name])}
                        onChange={handleChange}
                      />

                    ) : (

                      <input
                        id={field.name}
                        type={field.type || "text"}
                        name={field.name}
                        value={form[field.name] ?? ""}
                        onChange={handleChange}
                        required={field.required}
                        min={field.min}
                        max={field.max}
                        step={field.step}
                        maxLength={field.maxLength}
                        placeholder={field.placeholder}
                      />

                    )}

                  </div>

                ))}

              </div>

              <div className="admin-form-actions">

                <button
                  type="submit"
                  className="admin-primary-btn"
                >
                  {saving ? "Saving..." : "Save"}
                </button>

                <button
                  type="button"
                  className="admin-secondary-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

              </div>

            </fieldset>

          </form>

        </div>

      )}

      <div className="admin-table-card">

        <div className="admin-table-heading">

          <h2>{title}</h2>

          <span>{filteredItems.length} Items</span>

        </div>

        {loading ? (

          <p>Loading...</p>

        ) : filteredItems.length === 0 ? (

          <p>No items found.</p>

        ) : (

          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>

                <tr>

                  {columns.map((column) => (

                    <th key={column.key}>
                      {column.label}
                    </th>

                  ))}

                  <th>Actions</th>

                </tr>

              </thead>

              <tbody>

                {filteredItems.map((item) => (

                  <tr key={item[idField]}>

                    {columns.map((column) => (

                      <td key={column.key}>

                        {column.render
                          ? column.render(item)
                          : item[column.key] ?? "—"}

                      </td>

                    ))}

                    <td>

                      <div className="admin-row-actions">

                        <button
                          className="admin-edit-btn"
                          onClick={() => openEditForm(item)}
                          disabled={saving || showForm}
                        >
                          Edit
                        </button>

                        <button
                          className="admin-delete-btn"
                          onClick={() =>
                            deleteItem(item[idField])
                          }
                          disabled={saving || showForm}
                        >
                          Delete
                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}

export default AdminCrud;