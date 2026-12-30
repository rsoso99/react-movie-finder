function Movie(props) {
  const movie = props.movie;
  const movieUrl = "https://www.imdb.com/title/" + movie.imdbID + "/";

  return (
    <article className="movie">
      <a href={movieUrl} target="_blank" rel="noopener noreferrer">
        {movie.Poster !== "N/A" && (
          <img src={movie.Poster} alt={movie.Title} />
        )}
      </a>
      <div>
        <a href={movieUrl} target="_blank" rel="noopener noreferrer">
          <h2>{movie.Title}</h2>
        </a>
        <p>{movie.Type} | {movie.Year}</p>
      </div>
    </article>
  );
}

// 1. Class Component und State erstellen.
class MovieFinder extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      searchTerm: "",
      results: [],
      error: "",
      apiKey: "",
      needsApiKey: false
    };

    this.handleChange = this.handleChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
  }

  handleChange(event) {
    this.setState({ searchTerm: event.target.value });
  }

  handleSubmit(event) {
    event.preventDefault();

    const searchTerm = this.state.searchTerm.trim();
    if (!searchTerm) {
      return;
    }

    const apiKey = this.state.apiKey.trim();
    if (!apiKey) {
      this.setState({ needsApiKey: true });
      return;
    }

    this.setState({ error: "", needsApiKey: false });

    const url = "https://www.omdbapi.com/?s=" + encodeURIComponent(searchTerm)
      + "&apikey=" + encodeURIComponent(apiKey);

    fetch(url)
      .then(response => {
        if (!response.ok) {
          if (response.status === 401) {
            this.setState({ apiKey: "", needsApiKey: true });
          }
          throw new Error("Request failed");
        }
        return response.json();
      })
      .then(data => {
        if (data.Response === "False") {
          if (data.Error === "Invalid API key!") {
            this.setState({ apiKey: "", needsApiKey: true });
          }
          throw new Error(data.Error);
        }
        this.setState({ results: data.Search, error: "" });
      })
      .catch(error => {
        this.setState({ results: [], error: error.message });
      });
  }

  render() {
    return (
      <main>
        <h1>Movie Finder</h1>
        <form onSubmit={this.handleSubmit}>
          <label>
            Movie title
            <input name="searchTerm" type="text" placeholder="Frozen" required
              value={this.state.searchTerm} onChange={this.handleChange} />
          </label>
          {this.state.needsApiKey && (
            <label>
              Enter OMDb API key to search
              <input type="password" required value={this.state.apiKey}
                onChange={event => this.setState({ apiKey: event.target.value })} />
            </label>
          )}
          <button type="submit">Search</button>
        </form>

        {this.state.error && <p className="error">{this.state.error}</p>}

        {this.state.results.map(movie => (
          <Movie key={movie.imdbID} movie={movie} />
        ))}
      </main>
    );
  }
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<MovieFinder />);
