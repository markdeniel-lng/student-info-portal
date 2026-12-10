interface SearchBarProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  label?: string;
}

/** Search input with a clear button. */
export default function SearchBar({ value, onChange, placeholder = 'Search…', label = 'Search' }: SearchBarProps) {
  return (
    <div className="search">
      <label htmlFor="search-input" className="sr-only">
        {label}
      </label>
      <span className="search__icon" aria-hidden="true">
        ⌕
      </span>
      <input
        id="search-input"
        type="search"
        className="search__input"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button className="search__clear" onClick={() => onChange('')} aria-label="Clear search">
          ×
        </button>
      )}
    </div>
  );
}
