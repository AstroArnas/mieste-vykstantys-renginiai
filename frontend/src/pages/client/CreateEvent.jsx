import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../../api/axios";

function CreateEvent() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    date: "",
    category: "",
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get("/categories");
        setCategories(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load categories."
        );
      }
    };

    fetchCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleImageChange = (e) => {
    const selectedImage = e.target.files[0];

    if (!selectedImage) {
      setImage(null);
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(selectedImage.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      e.target.value = "";
      setImage(null);
      return;
    }

    if (selectedImage.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5MB.");
      e.target.value = "";
      setImage(null);
      return;
    }

    setImage(selectedImage);
    setError("");
  };

  const validateForm = () => {
    const missing = [];

    if (!form.title.trim()) {
      missing.push("Event title");
    }

    if (!form.description.trim()) {
      missing.push("Description");
    }

    if (!form.location.trim()) {
      missing.push("Location");
    }

    if (!form.date) {
      missing.push("Date and time");
    }

    if (!form.category) {
      missing.push("Category");
    }

    if (!image) {
      missing.push("Event image");
    }

    return missing;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const missingFields = validateForm();

    if (missingFields.length > 0) {
      setError(
        `Please complete the following required fields: ${missingFields.join(", ")}.`
      );
      return;
    }

    const selectedDate = new Date(form.date);

    if (Number.isNaN(selectedDate.getTime())) {
      setError("Please enter a valid event date and time.");
      return;
    }

    if (selectedDate <= new Date()) {
      setError("Event date and time must be in the future.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("title", form.title.trim());
      formData.append("description", form.description.trim());
      formData.append("location", form.location.trim());
      formData.append("date", selectedDate.toISOString());
      formData.append("category", form.category);
      formData.append("image", image);

      await axios.post("/events", formData);

      setSuccess("Event submitted successfully!");

      setForm({
        title: "",
        description: "",
        location: "",
        date: "",
        category: "",
      });

      setImage(null);

      setTimeout(() => {
        navigate("/dashboard/events");
      }, 1000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to submit event. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-lg bg-white p-6 shadow-sm">
        <h1 className="mb-2 text-2xl font-bold text-gray-900">
          Create New Event
        </h1>

        <p className="mb-6 text-sm text-gray-500">
          Complete all required fields to submit your event for approval.
        </p>

        {error && (
          <div
            className="mb-5 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            role="alert"
          >
            <p className="font-semibold">Please check your form:</p>
            <p className="mt-1">{error}</p>
          </div>
        )}

        {success && (
          <div
            className="mb-5 rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-700"
            role="status"
          >
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="title"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Event Title *
            </label>

            <input
              id="title"
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter event title"
              className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Description *
            </label>

            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe your event"
              rows="4"
              className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="location"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Location *
            </label>

            <input
              id="location"
              type="text"
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="Enter event location"
              className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="date"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Date and Time *
            </label>

            <input
              id="date"
              type="datetime-local"
              name="date"
              value={form.date}
              onChange={handleChange}
              // eslint-disable-next-line react-hooks/purity
              min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                .toISOString()
                .slice(0, 16)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="category"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Category *
            </label>

            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 outline-none focus:border-blue-500"
            >
              <option value="">Select a category</option>

              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="image"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Event Image * (JPG, PNG, WebP — maximum 5MB)
            </label>

            <input
              id="image"
              type="file"
              name="image"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />

            {image && (
              <p className="mt-2 text-sm text-green-700">
                Selected image: {image.name}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit Event"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateEvent;