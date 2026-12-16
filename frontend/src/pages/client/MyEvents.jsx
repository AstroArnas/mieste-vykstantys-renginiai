import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "../../api/axios";

const SERVER_URL = "http://localhost:5000";

function getImageUrl(image) {
  if (!image) return "";

  if (image.startsWith("http")) {
    return image;
  }

  return `${SERVER_URL}${image}`;
}

function MyEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const fetchMyEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get("/events/my/events");

      setEvents(
        Array.isArray(response.data)
          ? response.data
          : response.data.events || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load your events."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (eventId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeletingId(eventId);
      setError("");

      await axios.delete(`/events/${eventId}`);

      setEvents((prevEvents) =>
        prevEvents.filter((event) => event._id !== eventId)
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete event."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-600">
        Loading your events...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              My Events
            </h1>

            <p className="mt-2 text-gray-500">
              View and manage the events you have submitted.
            </p>
          </div>

          <Link
            to="/dashboard/create"
            className="rounded-md bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
          >
            Create New Event
          </Link>
        </div>

        {error && (
          <div className="mb-5 rounded-md bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {!error && events.length === 0 && (
          <div className="rounded-lg border border-gray-200 bg-white p-10 text-center">
            <h2 className="text-xl font-semibold text-gray-800">
              No events yet
            </h2>

            <p className="mt-2 text-gray-500">
              You have not submitted any events.
            </p>

            <Link
              to="/dashboard/create"
              className="mt-5 inline-block rounded-md bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Create Your First Event
            </Link>
          </div>
        )}

        {events.length > 0 && (
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-100 text-gray-600">
                  <tr>
                    <th className="px-5 py-4">Event</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Location</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {events.map((event) => (
                    <tr key={event._id}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {event.image && (
                            <img
                              src={getImageUrl(event.image)}
                              alt={event.title}
                              className="h-14 w-14 rounded-md object-cover"
                            />
                          )}

                          <span className="font-medium text-gray-900">
                            {event.title}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {new Date(event.date).toLocaleString()}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {event.location}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                            event.status
                          )}`}
                        >
                          {event.status || "pending"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">

                          <Link
                            to={`/dashboard/edit/${event._id}`}
                            className="font-medium text-blue-600 hover:underline"
                          >
                            Edit
                          </Link>

                          <Link
                            to={`/events/${event._id}`}
                            className="font-medium text-gray-600 hover:underline"
                          >
                            View
                          </Link>

                          <button
                            onClick={() => handleDelete(event._id)}
                            disabled={deletingId === event._id}
                            className="font-medium text-red-600 hover:underline disabled:opacity-50"
                          >
                            {deletingId === event._id
                              ? "Deleting..."
                              : "Delete"}
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyEvents;
