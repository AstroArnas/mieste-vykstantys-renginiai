import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

const SERVER_URL = "http://localhost:5000";

function EventDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await api.get(`/events/${id}`);
        setEvent(response.data.event || response.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load this event."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleRating = async (e) => {
    e.preventDefault();

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      await api.post(`/events/${id}/rate`, {
        value: Number(rating),
      });

      setMessage("Your rating has been submitted!");

      const response = await api.get(`/events/${id}`);
      setEvent(response.data.event || response.data);

    } catch (err) {
      setError(
        err.response?.data?.message || "Could not submit your rating."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getImageUrl = (image) => {
    if (!image) return null;

    return image.startsWith("http")
      ? image
      : `${SERVER_URL}${image}`;
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-16">
        <p className="text-gray-500">Loading event...</p>
      </div>
    );
  }

  if (error && !event) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-16">
        <p className="text-red-600">{error}</p>
        <Link to="/events" className="text-blue-600 mt-4 inline-block">
          Back to events
        </Link>
      </div>
    );
  }

  if (!event) return null;

  return (
    <main className="max-w-4xl mx-auto px-6 py-12">
      <Link
        to="/events"
        className="text-sm text-blue-600 hover:underline"
      >
        ← Back to events
      </Link>

      {event.image && (
        <img
          src={getImageUrl(event.image)}
          alt={event.title}
          className="w-full h-72 sm:h-96 object-cover rounded-lg mt-6"
        />
      )}

      <div className="mt-8">
        <p className="text-blue-600 text-sm font-medium">
          {event.category?.name || "Uncategorized"}
        </p>

        <h1 className="text-3xl sm:text-4xl font-bold mt-2">
          {event.title}
        </h1>

        <div className="flex flex-wrap gap-6 mt-5 text-sm text-gray-500">
          <p>
            Date:{" "}
            {event.date
              ? new Date(event.date).toLocaleString()
              : "Not specified"}
          </p>

          <p>Location: {event.location}</p>
        </div>

        <div className="mt-8">
          <h2 className="text-xl font-semibold">About this event</h2>

          <p className="text-gray-600 mt-3 leading-7 whitespace-pre-line">
            {event.description}
          </p>
        </div>

        {/* EVENT RATING */}
        <div className="border-t border-gray-200 mt-10 pt-8">
          <h2 className="text-xl font-semibold">Event rating</h2>

          <div className="flex items-center gap-3 mt-2">
            <div className="flex text-2xl">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={
                    star <= Math.round(event.averageRating || 0)
                      ? "text-yellow-400"
                      : "text-gray-300"
                  }
                >
                  ★
                </span>
              ))}
            </div>

            <p className="text-gray-600 text-sm">
              {Number(event.averageRating || 0).toFixed(1)} / 5
              {" "}({event.ratingCount || 0} ratings)
            </p>
          </div>
        </div>


        {user && user._id !== (event.createdBy?._id || event.createdBy) && (
          <div className="border-t border-gray-200 mt-8 pt-8">
            <h2 className="text-xl font-semibold">Leave a rating</h2>

            <form onSubmit={handleRating} className="mt-5 space-y-4">

              <div>
                <label className="block text-sm font-medium mb-2">
                  Your rating
                </label>

                <div
                  className="flex items-center gap-1"
                  onMouseLeave={() => setHoverRating(0)}
                  role="radiogroup"
                  aria-label="Choose your rating"
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      role="radio"
                      aria-checked={rating === star}
                      aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      className={`text-4xl transition-colors ${
                        star <= (hoverRating || rating)
                          ? "text-yellow-400"
                          : "text-gray-300"
                      } hover:scale-110`}
                    >
                      ★
                    </button>
                  ))}

                  <span className="ml-3 text-sm text-gray-500">
                    {hoverRating || rating} / 5
                  </span>
                </div>
              </div>

              {error && (
                <p className="text-red-600 text-sm">{error}</p>
              )}

              {message && (
                <p className="text-green-600 text-sm">{message}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit rating"}
              </button>
            </form>
          </div>
        )}

        {!user && (
          <p className="mt-6 text-sm text-gray-500">
            <Link to="/login" className="text-blue-600 hover:underline">
              Log in
            </Link>{" "}
            to leave a rating.
          </p>
        )}
      </div>
    </main>
  );
}

export default EventDetails;