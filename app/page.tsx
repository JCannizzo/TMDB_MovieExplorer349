"use client";
{/* There's a runtime error for not using both html and body tags in the code even though you don't use them in a .tsx file (because it's 
  basically a .js file but specifically for react) so please do ignore it. Also the dimensions and fonts changed by a couple pixels which is bothering me
  because I used the exact same css file I coded for homework 2. Learning react and next.js has been a struggle. */}
import { useMovies } from "./layout";
 
export default function MoviesPage() {
  const {
    movies,
    imageBase,
    currentPage,
    totalPages,
    error,
    handleSearchChange,
    handleSortChange,
    goToPrevPage,
    goToNextPage,
  } = useMovies();
 
  return (
    <>
      {/* Header */}
      <header className="site-header">
        <div className="header-inner">
          <h1>Movie Explorer</h1>
        </div>
      </header>
 
      {/* Search / sort panel */}
      <div className="search-panel">
        <div className="search-inner">
          <div className="controls">
            <input
              id="searchInput"
              type="search"
              placeholder="Search for a movie..."
              onChange={handleSearchChange}
            />
            <select id="sortSelect" defaultValue="popular" onChange={handleSortChange}>
              <option value="popular">Sort By</option>
              <option value="release_desc">Release Date (Newest)</option>
              <option value="release_asc">Release Date (Oldest)</option>
              <option value="rating_desc">Rating (Highest)</option>
              <option value="rating_asc">Rating (Lowest)</option>
              <option value="top_rated">Top Rated</option>
              <option value="upcoming">Upcoming</option>
            </select>
          </div>
        </div>
      </div>

      <main>
        <section className="movies-area">
          <div id="moviesGrid" className="movies-grid">
            {error ? (
              <p style={{ gridColumn: "1/-1", padding: "20px", color: "#900" }}>
                Error loading movies.
              </p>
            ) : movies.length === 0 ? (
              <p style={{ gridColumn: "1/-1", padding: "20px", color: "#444" }}>
                No movies found.
              </p>
            ) : (
              movies.map((m) => (
                <div key={m.id} className="movie-card">
                  <img
                    className="poster"
                    alt={m.title}
                    src={
                      m.poster_path
                        ? imageBase + m.poster_path
                        : "https://via.placeholder.com/300x450?text=No+Image"
                    }
                  />
                  <div className="movie-title">{m.title}</div>
                  <div className="meta">
                    Release Date: {m.release_date || "N/A"}
                  </div>
                  <div className="meta">
                    Rating:{" "}
                    <span className="rating">
                      {m.vote_average ? m.vote_average.toFixed(1) : "N/A"}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
 
        {/* Pagination */}
        <nav className="pagination">
          <button
            id="prevBtn"
            className="page-btn"
            disabled={currentPage <= 1}
            onClick={goToPrevPage}
          >
            Previous
          </button>
          <span id="pageInfo">
            Page {currentPage} of {totalPages}
          </span>
          <button
            id="nextBtn"
            className="page-btn"
            disabled={currentPage >= totalPages}
            onClick={goToNextPage}
          >
            Next
          </button>
        </nav>
      </main>
    </>
  );
}
 