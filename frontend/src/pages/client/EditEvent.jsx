import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import axios from "../../api/axios";

const SERVER_URL = "http://localhost:5000";

function getImageUrl(image) {
  if (!image) return "";

  if (image.startsWith("http")) {
    return image;
  }

  return `${SERVER_URL}${image}`;
}

function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    location: "",
    category: "",
  });

  const [image, setImage] = useState(null);
  const [currentImage, setCurrentImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await axios.get(
          `/events/my/events/${id}`
        );

        const event = response.data;

        setFormData({
          title: event.title || "",
          description: event.description || "",
          date: event.date
            ? new Date(event.date).toISOString().slice(0, 16)
            : "",
          location: event.location || "",
          category: event.category?._id || event.category || "",
        });

        setCurrentImage(event.image || "");
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to load event."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const data = new FormData();

      data.append("title", formData.title);
      data.append("description", formData.description);
      data.append("date", formData.date);
      data.append("location", formData.location);

      if (formData.category) {
        data.append("category", formData.category);
      }

      if (image) {
        data.append("image", image);
      }

      await axios.put(`/events/${id}`, data);

      navigate("/dashboard/events", {
        state: {
          message: "Event updated successfully!",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update event."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-600">
        Loading event details...
      </div>
    );
  }

  if (error && !formData.title) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 text-center">
        <p className="text-red-600">{error}</p>

        <Link
          to="/dashboard/events"
          className="mt-4 inline-block text-blue-600 hover:underline"
        >
          Back to My Events
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">

        <div className="mb-8">
          <Link
            to="/dashboard/events"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            ← Back to My Events
          </Link>

          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            Edit Event
          </h1>

          <p className="mt-2 text-gray-500">
            Update your event information below.
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

          {error && (
            <div className="mb-5 rounded-md bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Event Title
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows="5"
                className="w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Event Date
              </label>

              <input
                type="datetime-local"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
                className="w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Location
              </label>

              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                className="w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            {currentImage && (
              <div>
                <label className="mb-2 block font-medium text-gray-700">
                  Current Event Image
                </label>

                <img
                  src={getImageUrl(currentImage)}
                  alt="Current event"
                  className="h-48 w-full rounded-lg object-cover"
                />
              </div>
            )}

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Change Event Image
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setImage(e.target.files[0] || null)
                }
                className="w-full rounded-md border border-gray-300 p-3"
              />

              <p className="mt-2 text-sm text-gray-500">
                Leave empty to keep your current image.
              </p>

              {image && (
                <p className="mt-2 text-sm text-green-600">
                  Selected: {image.name}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-4">

              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Saving Changes..." : "Update Event"}
              </button>

              <Link
                to="/dashboard/events"
                className="rounded-md border border-gray-300 px-6 py-3 font-medium text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </Link>

            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditEvent;
