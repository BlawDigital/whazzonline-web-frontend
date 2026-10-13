import "./category-checkboxes.css";
export function CategoryCheckboxes({
  categories,
  selected,
  onChange,
}: {
  categories: string[];
  selected: string[];
  onChange: (values: string[]) => void;
}) {
  return (
    <div
      className="category-checkboxes"
      role="group"
      aria-label="Subcategory filters"
    >
      {["All", ...categories.filter((name) => name !== "All")].map((name) => (
        <label key={name}>
          <input
            type="checkbox"
            checked={
              name === "All" ? !selected.length : selected.includes(name)
            }
            onChange={() =>
              onChange(
                name === "All"
                  ? []
                  : selected.includes(name)
                    ? selected.filter((value) => value !== name)
                    : [...selected, name],
              )
            }
          />
          <span>{name}</span>
        </label>
      ))}
    </div>
  );
}
