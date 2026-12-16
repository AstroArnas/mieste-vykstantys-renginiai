import { Link } from "react-router-dom";

function Home() {
  return (
    <main className="max-w-6xl mx-auto px-6 py-24">

      <div className="max-w-2xl">
        <p className="text-blue-600 font-medium mb-4">
          Discover. Participate. Create.
        </p>

        <h1 className="text-5xl font-bold leading-tight">
          Find events worth attending.
        </h1>

        <p className="text-gray-500 mt-6 text-lg leading-relaxed">
          Discover interesting events in your area or create
          your own and share them with others.
        </p>

        <div className="flex gap-4 mt-8">
          <Link
            to="/events"
            className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700"
          >
            Explore events
          </Link>

          <Link
            to="/register"
            className="border border-gray-300 px-6 py-3 rounded-md hover:bg-gray-50"
          >
            Create account
          </Link>
        </div>
      </div>

    </main>
  );
}

export default Home;