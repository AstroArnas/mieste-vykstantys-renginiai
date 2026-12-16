import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "../../api/axios";

function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchEvents();
  }, []);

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

  const pending = events.filter((event) => event.status === "pending").length;

  const approved = events.filter((event) => event.status === "approved").length;

  const rejected = events.filter((event) => event.status === "rejected").length;

  const stats = [
    {
      title: "Total Events",
      count: events.length,
      style: "bg-blue-50 text-blue-700",
    },
    {
      title: "Pending",
      count: pending,
      style: "bg-yellow-50 text-yellow-700",
    },
    {
      title: "Approved",
      count: approved,
      style: "bg-green-50 text-green-700",
    },
    {
      title: "Rejected",
      count: rejected,
      style: "bg-red-50 text-red-700",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 text-center text-gray-600">
        Loading admin dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        {/* Dashboard Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>

          <p className="mt-2 text-gray-500">
            Manage submitted events and monitor their status.
          </p>

          {/* Admin Navigation */}
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/admin"
              className="rounded-md bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700"
            >
              Dashboard
            </Link>

            <Link
              to="/admin/events"
              className="rounded-md border border-gray-300 bg-white px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Manage Events
            </Link>

            <Link
              to="/admin/categories"
              className="rounded-md border border-gray-300 bg-white px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Manage Categories
            </Link>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-5 rounded-md bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Event Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.title} className={`rounded-lg p-6 ${stat.style}`}>
              <p className="text-sm font-medium">{stat.title}</p>

              <p className="mt-2 text-3xl font-bold">{stat.count}</p>
            </div>
          ))}
        </div>

        {/* Recent Events */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-gray-900">
              Recent Submitted Events
            </h2>

            <Link
              to="/admin/events"
              className="font-medium text-blue-600 hover:underline"
            >
              View All Events
            </Link>
          </div>

          {events.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              No events have been submitted yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-100 text-gray-600">
                  <tr>
                    <th className="px-4 py-3">Event</th>
                    <th className="px-4 py-3">Organizer</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {events.slice(0, 5).map((event) => (
                    <tr key={event._id}>
                      <td className="px-4 py-4 font-medium text-gray-900">
                        {event.title}
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {event.createdBy?.name ||
                          event.createdBy?.email ||
                          "Unknown"}
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {event.date
                          ? new Date(event.date).toLocaleDateString()
                          : "No date"}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                            event.status === "approved"
                              ? "bg-green-100 text-green-700"
                              : event.status === "rejected"
                                ? "bg-red-100 text-red-700"
                                : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {event.status || "pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
