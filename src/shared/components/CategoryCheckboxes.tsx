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
      className="category-checkboxes flex flex-wrap items-center [gap:12px_16px] [&_label]:flex [&_label]:items-center [&_label]:gap-[7px] [&_label]:cursor-pointer [&_label]:[color:#667085] [&_label]:text-[12px] [&_label]:whitespace-nowrap [&_input]:appearance-none [&_input]:w-[18px] [&_input]:h-[18px] [&_input]:shrink-0 [&_input]:m-[0] [&_input]:[border:1px_solid_#cbd5e1] [&_input]:rounded-[6px] [&_input]:[background:#fff] [&_input]:grid [&_input]:[place-content:center] [&_input]:cursor-pointer [&_input:checked]:[background:#27ae60] [&_input:checked]:[border-color:#27ae60] [&_input:checked::after]:[content:''] [&_input:checked::after]:w-[9px] [&_input:checked::after]:h-[5px] [&_input:checked::after]:[border-left:2px_solid_white] [&_input:checked::after]:[border-bottom:2px_solid_white] [&_input:checked::after]:[transform:translateY(-1px)_rotate(-45deg)] [&_input:focus-visible]:[outline:2px_solid_#085e55] [&_input:focus-visible]:[outline-offset:3px]"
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
