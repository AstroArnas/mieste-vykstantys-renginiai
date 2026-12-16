import { useEffect, useState } from "react";
import axios from "../../api/axios";

function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // FETCH ALL EVENTS
  const fetchEvents = async () => {
    try {
      setLoading(true);

      const response = await axios.get("/events/admin/all");

      const eventList = Array.isArray(response.data)
        ? response.data
        : response.data.events || [];

      setEvents(eventList);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // APPROVE OR REJECT EVENT
  const updateStatus = async (eventId, status) => {
    const action = status === "approved" ? "approve" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this event?`,
    );

    if (!confirmed) return;

    try {
      setProcessingId(eventId);
      setError("");
      setMessage("");

      // Correct backend endpoint
      const response = await axios.patch(`/events/admin/${eventId}/status`, {
        status,
      });

      // Update event in local state
      setEvents((previousEvents) =>
        previousEvents.map((event) =>
          event._id === eventId
            ? {
                ...event,
                status: response.data.event?.status || status,
              }
            : event,
        ),
      );

      setMessage(`Event ${action}d successfully.`);
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${action} event.`);
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async (eventId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      setDeletingId(eventId);
      setError("");

      await axios.delete(`/events/${eventId}`);

      setEvents((prevEvents) =>
        prevEvents.filter((event) => event._id !== eventId),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete event.");
    } finally {
      setDeletingId(null);
    }
  };

  // FILTER EVENTS
  const filteredEvents =
    filter === "all"
      ? events
      : events.filter((event) => event.status === filter);

  // STATUS COLORS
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

  // LOADING
  if (loading) {
    return (
      <div className="p-8 text-center text-gray-600">Loading events...</div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-7xl">
        {/* PAGE HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Manage Events</h1>

          <p className="mt-2 text-gray-500">
            Review, approve, or reject submitted events.
          </p>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-5 rounded-md bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* SUCCESS MESSAGE */}
        {message && (
          <div className="mb-5 rounded-md bg-green-50 p-4 text-green-700">
            {message}
          </div>
        )}

        {/* STATUS FILTER */}
        <div className="mb-6">
          <label
            htmlFor="statusFilter"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Filter by status
          </label>

          <select
            id="statusFilter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-md border border-gray-300 bg-white px-4 py-2"
          >
            <option value="all">All Events</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* EVENTS TABLE */}
        {filteredEvents.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-white p-10 text-center text-gray-500">
            No events found for this filter.
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                {/* TABLE HEADER */}
                <thead className="bg-gray-100 text-gray-600">
                  <tr>
                    <th className="px-5 py-4">Event</th>
                    <th className="px-5 py-4">Organizer</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                {/* TABLE BODY */}
                <tbody className="divide-y divide-gray-100">
                  {filteredEvents.map((event) => (
                    <tr key={event._id}>
                      {/* EVENT */}
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {event.title}
                        </p>

                        <p className="mt-1 text-gray-500">{event.location}</p>
                      </td>

                      {/* ORGANIZER */}
                      <td className="px-5 py-4 text-gray-600">
                        {event.createdBy?.name ||
                          event.createdBy?.email ||
                          "Unknown"}
                      </td>

                      {/* DATE */}
                      <td className="px-5 py-4 text-gray-600">
                        {event.date
                          ? new Date(event.date).toLocaleDateString()
                          : "No date"}
                      </td>

                      {/* STATUS */}
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                            event.status,
                          )}`}
                        >
                          {event.status || "pending"}
                        </span>
                      </td>

                      {/* ACTIONS */}
                      <td className="px-5 py-4">
                        {event.status === "pending" ? (
                          <div className="flex flex-wrap gap-2">
                            {/* APPROVE */}
                            <button
                              onClick={() =>
                                updateStatus(event._id, "approved")
                              }
                              disabled={processingId !== null}
                              className="rounded-md bg-green-600 px-3 py-2 text-xs font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {processingId === event._id
                                ? "Processing..."
                                : "Approve"}
                            </button>

                            {/* REJECT */}
                            <button
                              onClick={() =>
                                updateStatus(event._id, "rejected")
                              }
                              disabled={processingId !== null}
                              className="rounded-md bg-red-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {processingId === event._id
                                ? "Processing..."
                                : "Reject"}
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleDelete(event._id)}
                            disabled={deletingId === event._id}
                            className="font-medium text-red-600 hover:underline disabled:opacity-50"
                          >
                            {deletingId === event._id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        )}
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

export default ManageEvents;
