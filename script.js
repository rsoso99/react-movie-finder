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
      apiKey: "",
      results: [],
      error: ""
    };

    this.handleChange = this.handleChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
  }

  handleChange(event) {
    const name = event.target.name;
    const value = event.target.value;

    this.setState({ [name]: value });
  }

  handleSubmit(event) {
    event.preventDefault();

    const searchTerm = this.state.searchTerm.trim();
    const apiKey = this.state.apiKey.trim();

    if (!searchTerm || !apiKey) {
      return;
    }

    this.setState({ error: "" });

    const url = "https://www.omdbapi.com/?s=" + encodeURIComponent(searchTerm)
      + "&apikey=" + encodeURIComponent(apiKey);

    fetch(url)
      .then(response => {
        if (!response.ok) {
          throw new Error("Request failed");
        }
        return response.json();
      })
      .then(data => {
        if (data.Response === "False") {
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
            OMDb API key
            <input name="apiKey" type="password" required
              value={this.state.apiKey} onChange={this.handleChange} />
          </label>
          <a className="key-link" href="https://www.omdbapi.com/apikey.aspx"
            target="_blank" rel="noopener noreferrer">Get an API key</a>
          <label>
            Movie title
            <input name="searchTerm" type="text" placeholder="Frozen" required
              value={this.state.searchTerm} onChange={this.handleChange} />
          </label>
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
