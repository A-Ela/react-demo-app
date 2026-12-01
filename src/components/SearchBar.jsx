export default function SearchBar({ value, onChange }) {
  return (
    <div className="search">
      <label htmlFor="search" className="visually-hidden">
        Search users
      </label>
      <input
        id="search"
        type="search"
        placeholder="Search by name, username or email"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
      />
    </div>
  );
}
