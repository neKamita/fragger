import React, { useState, useEffect } from "react";
import { Search, Calendar, Map, Filter, Play, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Match {
  id: string;
  map: string;
  date: string;
  duration: string;
  scoreTeam1: number;
  scoreTeam2: number;
  team1: string;
  team2: string;
  result: "win" | "loss" | "draw";
}

export const MatchHistory: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [mapFilter, setMapFilter] = useState<string>("all");
  const [resultFilter, setResultFilter] = useState<string>("all");
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch matches from API
  useEffect(() => {
    const fetchMatches = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/v1/matches");
        if (!response.ok) {
          throw new Error("Failed to fetch matches");
        }
        const data = await response.json();
        setMatches(data.matches || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load matches");
        setMatches([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, []);

  const filteredMatches = matches.filter((match) => {
    const matchesSearch =
      match.team1.toLowerCase().includes(searchQuery.toLowerCase()) ||
      match.team2.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMap = mapFilter === "all" || match.map === mapFilter;
    const matchesResult =
      resultFilter === "all" || match.result === resultFilter;
    return matchesSearch && matchesMap && matchesResult;
  });

  const handleOpenMatch = (matchId: string) => {
    navigate(`/match/${matchId}`);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold">
            Match <span className="text-blue-500">History</span>
          </h1>
        </div>
      </header>

      {/* Filters */}
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex flex-wrap gap-4 items-center">
          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              size={16}
            />
            <input
              type="text"
              placeholder="Search teams..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Map Filter */}
          <div className="flex items-center gap-2">
            <Map size={14} className="text-gray-500" />
            <select
              value={mapFilter}
              onChange={(e) => setMapFilter(e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="all">All Maps</option>
              <option value="de_dust2">Dust 2</option>
              <option value="de_mirage">Mirage</option>
              <option value="de_inferno">Inferno</option>
              <option value="de_nuke">Nuke</option>
              <option value="de_ancient">Ancient</option>
            </select>
          </div>

          {/* Result Filter */}
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-gray-500" />
            <select
              value={resultFilter}
              onChange={(e) => setResultFilter(e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="all">All Results</option>
              <option value="win">Wins</option>
              <option value="loss">Losses</option>
            </select>
          </div>
        </div>
      </div>

      {/* Match List */}
      <div className="max-w-6xl mx-auto px-4 pb-8">
        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            <span className="ml-2 text-gray-400">Loading matches...</span>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="text-center py-12 text-red-400">
            <p>{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm"
            >
              Retry
            </button>
          </div>
        )}

        {/* Match List */}
        {!loading && !error && (
          <div className="space-y-3">
            {filteredMatches.map((match) => (
              <div
                key={match.id}
                className="bg-gray-900 border border-gray-800 rounded-lg p-4 hover:border-gray-700 transition-colors"
              >
                <div className="flex items-center justify-between">
                  {/* Left: Map & Date */}
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gray-800 rounded-lg overflow-hidden">
                      <img
                        src={`/assets/maps/${match.map}_radar.png`}
                        alt={match.map}
                        className="w-full h-full object-cover opacity-60"
                      />
                    </div>
                    <div>
                      <div className="font-medium text-white capitalize">
                        {match.map.replace("de_", "")}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Calendar size={12} />
                        <span>{match.date}</span>
                        <span>•</span>
                        <span>{match.duration}</span>
                      </div>
                    </div>
                  </div>

                  {/* Center: Score */}
                  <div className="flex items-center gap-4 text-center">
                    <div className="text-right">
                      <div className="text-sm text-gray-400">{match.team1}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-2xl font-bold ${
                          match.result === "win"
                            ? "text-green-400"
                            : "text-white"
                        }`}
                      >
                        {match.scoreTeam1}
                      </span>
                      <span className="text-gray-600">:</span>
                      <span
                        className={`text-2xl font-bold ${
                          match.result === "loss"
                            ? "text-red-400"
                            : "text-white"
                        }`}
                      >
                        {match.scoreTeam2}
                      </span>
                    </div>
                    <div className="text-left">
                      <div className="text-sm text-gray-400">{match.team2}</div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-1 text-xs rounded ${
                        match.result === "win"
                          ? "bg-green-900/30 text-green-400"
                          : "bg-red-900/30 text-red-400"
                      }`}
                    >
                      {match.result.toUpperCase()}
                    </span>
                    <button
                      onClick={() => handleOpenMatch(match.id)}
                      className="flex items-center gap-1 px-3 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm transition-colors"
                    >
                      <Play size={14} />
                      <span>Watch</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {filteredMatches.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                No matches found
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
