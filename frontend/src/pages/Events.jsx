import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const SERVER_URL = "http://localhost:5000";

function Events() {
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [eventsResponse, categoriesResponse] = await Promise.all([
          api.get("/events"),
          api.get("/categories"),
        ]);

        const eventsData = eventsResponse.data;
        const categoriesData = categoriesResponse.data;

        setEvents(
          Array.isArray(eventsData)
            ? eventsData
            : eventsData.events || []
        );

        setCategories(
          Array.isArray(categoriesData)
            ? categoriesData
            : categoriesData.categories || []
        );
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load events."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredEvents =
    selectedCategory === "all"
      ? events
      : events.filter((event) => {
          const categoryId =
            event.category?._id || event.category;

          return categoryId === selectedCategory;
        });

  const getImageUrl = (image) => {
    if (!image) return null;

    return image.startsWith("http")
      ? image
      : `${SERVER_URL}${image}`;
  };

  // DISPLAY EVENT RATING STARS
  const RatingStars = ({ averageRating, ratingCount }) => {
    const ratingValue = Number(averageRating || 0);

    return (
      <div className="flex items-center gap-2 mt-3">
        <div className="flex text-lg">
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              className={
                star <= Math.round(ratingValue)
                  ? "text-yellow-400"
                  : "text-gray-300"
              }
            >
              ★
            </span>
          ))}
        </div>

        <span className="text-sm text-gray-500">
          {ratingValue.toFixed(1)} ({ratingCount || 0})
        </span>
      </div>
    );
  };

  return (
    <main className="max-w-6xl mx-auto px-6 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
        <div>
          <h1 className="text-3xl font-bold">Explore events</h1>
          <p className="text-gray-500 mt-2">
            Find something interesting to attend.
          </p>
        </div>

        <div>
          <label
            htmlFor="category"
            className="block text-sm font-medium mb-2"
          >
            Filter by category
          </label>

          <select
            id="category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full sm:w-56 border border-gray-300 rounded-md px-3 py-2 bg-white"
          >
            <option value="all">All categories</option>

            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <p className="text-gray-500 mt-12">Loading events...</p>
      )}

      {error && (
        <p className="mt-8 rounded-md bg-red-50 p-4 text-red-600">
          {error}
        </p>
      )}

      {!loading && !error && filteredEvents.length === 0 && (
        <div className="text-center py-20">
          <h2 className="text-xl font-semibold">No events found</h2>
          <p className="text-gray-500 mt-2">
            Try another category or check back later.
          </p>
        </div>
      )}

      {!loading && !error && filteredEvents.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
          {filteredEvents.map((event) => (
            <article
              key={event._id}
              className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
            >
              {event.image ? (
                <img
                  src={getImageUrl(event.image)}
                  alt={event.title}
                  className="w-full h-48 object-cover"
                />
              ) : (
                <div className="w-full h-48 bg-gray-100 flex items-center justify-center text-gray-400">
                  No image
                </div>
              )}

              <div className="p-5">
                <p className="text-sm text-blue-600 font-medium">
                  {event.category?.name || "Uncategorized"}
                </p>

                <h2 className="text-xl font-semibold mt-2">
                  {event.title}
                </h2>

                {/* EVENT RATING */}
                <RatingStars
                  averageRating={event.averageRating}
                  ratingCount={event.ratingCount}
                />

                <p className="text-sm text-gray-500 mt-3">
                  {event.date
                    ? new Date(event.date).toLocaleDateString()
                    : "Date not set"}
                </p>

                <p className="text-sm text-gray-500 mt-1">
                  {event.location}
                </p>

                <p className="text-sm text-gray-600 mt-3 line-clamp-2">
                  {event.description}
                </p>

                <Link
                  to={`/events/${event._id}`}
                  className="inline-block mt-5 text-blue-600 text-sm font-medium hover:underline"
                >
                  View details →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default Events;