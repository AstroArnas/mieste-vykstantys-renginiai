
import { useEffect, useState } from "react";
import axios from "../../api/axios";

function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);

      const response = await axios.get("/categories");

      const categoryList = Array.isArray(response.data)
        ? response.data
        : response.data.categories || [];

      setCategories(categoryList);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load categories."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();

    if (!categoryName.trim()) {
      setError("Please enter a category name.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await axios.post("/categories", {
        name: categoryName.trim(),
      });

      const newCategory = response.data.category || response.data;

      setCategories((previous) => [
        ...previous,
        newCategory,
      ]);

      setCategoryName("");
      setMessage("Category added successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to add category."
      );
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (category) => {
    setEditingId(category._id);
    setEditingName(category.name);
    setError("");
    setMessage("");
  };

  const handleUpdateCategory = async (id) => {
    if (!editingName.trim()) {
      setError("Category name cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await axios.put(`/categories/${id}`, {
        name: editingName.trim(),
      });

      const updatedCategory =
        response.data.category || response.data;

      setCategories((previous) =>
        previous.map((category) =>
          category._id === id
            ? updatedCategory
            : category
        )
      );

      setEditingId(null);
      setEditingName("");
      setMessage("Category updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update category."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await axios.delete(`/categories/${id}`);

      setCategories((previous) =>
        previous.filter((category) => category._id !== id)
      );

      setMessage("Category deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete category."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-600">
        Loading categories...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Manage Categories
          </h1>

          <p className="mt-2 text-gray-500">
            Create, update, and delete event categories.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-md bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-md bg-green-50 p-4 text-green-700">
            {message}
          </div>
        )}

        <div className="mb-8 rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">
            Add New Category
          </h2>

          <form
            onSubmit={handleAddCategory}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              placeholder="Enter category name"
              className="flex-1 rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            />

            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Add Category"}
            </button>
          </form>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-5 text-xl font-semibold text-gray-900">
            Existing Categories ({categories.length})
          </h2>

          {categories.length === 0 ? (
            <p className="py-6 text-center text-gray-500">
              No categories have been created yet.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {categories.map((category) => (
                <div
                  key={category._id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  {editingId === category._id ? (
                    <>
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) =>
                          setEditingName(e.target.value)
                        }
                        className="flex-1 rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                      />

                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            handleUpdateCategory(category._id)
                          }
                          disabled={saving}
                          className="rounded-md bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          Save
                        </button>

                        <button
                          onClick={() => {
                            setEditingId(null);
                            setEditingName("");
                          }}
                          className="rounded-md bg-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-300"
                        >
                          Cancel
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <span className="font-medium text-gray-800">
                        {category.name}
                      </span>

                      <div className="flex gap-2">
                        <button
                          onClick={() => startEditing(category)}
                          className="rounded-md bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() =>
                            handleDeleteCategory(category._id)
                          }
                          disabled={saving}
                          className="rounded-md bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ManageCategories;