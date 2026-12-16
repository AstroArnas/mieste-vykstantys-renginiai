import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";

function Dashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get("/events/my/events");
        const data = response.data;

        setEvents(Array.isArray(data) ? data : data.events || []);
      } catch (error) {
        console.error("Could not load your events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const pending = events.filter((event) => event.status === "pending").length;
  const approved = events.filter((event) => event.status === "approved").length;
  const rejected = events.filter((event) => event.status === "rejected").length;

  return (
    <main className="max-w-6xl mx-auto px-6 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">My dashboard</h1>
          <p className="text-gray-500 mt-2">
            Manage your events from one place.
          </p>
        </div>

        <Link
          to="/dashboard/create"
          className="bg-blue-600 text-white px-5 py-3 rounded-md text-center hover:bg-blue-700"
        >
          Create event
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10">
        <div className="border border-gray-200 rounded-lg p-5">
          <p className="text-sm text-gray-500">Pending</p>
          <p className="text-3xl font-semibold mt-2">{pending}</p>
        </div>

        <div className="border border-gray-200 rounded-lg p-5">
          <p className="text-sm text-gray-500">Approved</p>
          <p className="text-3xl font-semibold mt-2">{approved}</p>
        </div>

        <div className="border border-gray-200 rounded-lg p-5">
          <p className="text-sm text-gray-500">Rejected</p>
          <p className="text-3xl font-semibold mt-2">{rejected}</p>
        </div>
      </div>

      <div className="flex justify-between items-center mt-12 mb-5">
        <h2 className="text-xl font-semibold">Recent events</h2>
        <Link
          to="/dashboard/events"
          className="text-sm text-blue-600 hover:underline"
        >
          View all
        </Link>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading your events...</p>
      ) : events.length === 0 ? (
        <div className="border border-gray-200 rounded-lg p-8 text-center">
          <p className="text-gray-600">You haven't created any events yet.</p>
          <Link
            to="/dashboard/create"
            className="inline-block mt-4 text-blue-600 hover:underline"
          >
            Create your first event
          </Link>
        </div>
      ) : (
        <div className="border border-gray-200 rounded-lg divide-y">
          {events.slice(0, 5).map((event) => (
            <div
              key={event._id}
              className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div>
                <h3 className="font-medium">{event.title}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  {event.date
                    ? new Date(event.date).toLocaleDateString()
                    : "Date not set"}
                </p>
              </div>

              <span className="text-sm capitalize text-gray-600">
                {event.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default Dashboard;
