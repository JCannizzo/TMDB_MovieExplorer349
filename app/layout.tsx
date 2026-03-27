"use client";
/* So the API started having some issues with loading certain pictures, loading the number of total pages during pagination and sorting, and has been
generally unstable since I made the homework 2 code. since these issues also occur when running my homework 2 now even though they didn't literally last
week, I know it's the API's fault. Everything else should be working properly. */
import { useState, useEffect, useCallback, useRef, createContext, useContext } from "react";
import "./globals.css";
 
 
export interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
}
 
interface MoviesContextValue {
  movies: Movie[];
  imageBase: string;
  currentPage: number;
  totalPages: number;
  error: boolean;
  currentSort: string;
  handleSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSortChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  goToPrevPage: () => void;
  goToNextPage: () => void;
}
 
// lets page.tsx read state without prop-drilling and the code breaks without it. I need to do this because I have fetch and load functions
// for the movie API that get angry with prop drilling and trying to create everything from scratch in what limited time I had left 
// (I started learning React on 3/26 which I know was my bad) is inadvisable.
 
export const MoviesContext = createContext<MoviesContextValue | null>(null);
 
export function useMovies(): MoviesContextValue {
  const ctx = useContext(MoviesContext);
  if (!ctx) throw new Error("useMovies must be used inside MoviesLayout");
  return ctx;
}
 
// TMDB helpers / fetch function but react
 
const API_KEY = "68dfdad8a49dd062cae0f9415152e8b0";
const FALLBACK_IMAGE_BASE = "https://image.tmdb.org/t/p/w500";
 
async function tmdbFetch(
  path: string,
  params: Record<string, string | number | undefined> = {}
): Promise<any> {
  const url = new URL(`https://api.themoviedb.org/3/${path}`);
  url.searchParams.set("api_key", API_KEY);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  });
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error("TMDB fetch failed: " + res.status);
  return res.json();
}
 
// Sort values and mapping
 
const DISCOVER_SORT_MAP: Record<string, string> = {
  release_desc: "release_date.desc",
  release_asc: "release_date.asc",
  rating_desc: "vote_average.desc",
  rating_asc: "vote_average.asc",
};
 
// Layout cards
 
export default function MoviesLayout({ children }: { children: React.ReactNode }) {
  const [imageBase, setImageBase] = useState(FALLBACK_IMAGE_BASE);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentMode, setCurrentMode] = useState<"popular" | "search">("popular");
  const [currentSort, setCurrentSort] = useState("popular");
  const [error, setError] = useState(false);
 
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
 
  // Fetch the TMDB-recommended image base URL once fetched but before loading it to the page (it's causing some image laoding problems with foreign films
  // but this is what the TMDB API site itself recommended so it might be the API's fault.)
  useEffect(() => {
    tmdbFetch("configuration")
      .then((config) => {
        const images = config.images ?? {};
        const base = images.secure_base_url ?? images.base_url;
        const sizes: string[] = images.poster_sizes ?? [];
        const size = sizes.includes("w500") ? "w500" : sizes[2] ?? sizes[0] ?? "w500";
        if (base) setImageBase(`${base}${size}`);
      })
      .catch((err) => console.warn("Failed to load TMDB configuration:", err));
  }, []);
 
  // Core fetch logic runs whenever page changes (basically loadMovies from hw2 but I know what I'm doing now and don't need the render function)
  const loadMovies = useCallback(
    async (
      page: number,
      mode: "popular" | "search",
      query: string,
      sort: string
    ) => {
      setError(false);
      try {
        let data: { results: Movie[]; total_pages: number };
 
        if (mode === "search" && query.trim()) {
          data = await tmdbFetch("search/movie", { query, page });
        } 
        else if (sort === "popular") {
          data = await tmdbFetch("movie/popular", { page });
        } 
        else if (sort === "top_rated") {
          data = await tmdbFetch("movie/top_rated", { page });
        } 
        else if (sort === "upcoming") {
          data = await tmdbFetch("movie/upcoming", { page });
        } 
        else {
          data = await tmdbFetch("discover/movie", {
            page,
            sort_by: DISCOVER_SORT_MAP[sort] ?? "popularity.desc",
          });
        }
 
        setMovies((data.results ?? []).slice(0, 20)); // cap at 20 as requested from hw2.
        setTotalPages(data.total_pages ?? 1);
        setCurrentPage(page);
      } catch (err) {
        console.error(err);
        setError(true);
      }
    },
    []
  );
 
  useEffect(() => {
    loadMovies(currentPage, currentMode, searchQuery, currentSort);
  }, [currentPage, currentMode, searchQuery, currentSort, loadMovies]);
 
  // Debounced search like hw2 but refined
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      const trimmed = value.trim();
      setSearchQuery(trimmed);
      setCurrentMode(trimmed.length > 0 ? "search" : "popular");
      setCurrentPage(1);
    }, 400);
  };
 
  // Changing the sort dropdown clears any active search by priority
  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCurrentSort(e.target.value);
    setCurrentMode("popular");
    setSearchQuery("");
    setCurrentPage(1);
  };
 
  const goToPrevPage = () => setCurrentPage((p) => Math.max(1, p - 1));
  const goToNextPage = () => setCurrentPage((p) => Math.min(totalPages, p + 1));
 
  return (
    <MoviesContext.Provider
      value={{
        movies,
        imageBase,
        currentPage,
        totalPages,
        error,
        currentSort,
        handleSearchChange,
        handleSortChange,
        goToPrevPage,
        goToNextPage,
      }}
    >
      {children}
    </MoviesContext.Provider>
  );
}