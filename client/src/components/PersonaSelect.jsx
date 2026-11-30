export function PersonaSelect({ personas, value, onChange, disabled }) {
  return (
    <select
      className="persona-select"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled || personas.length === 0}
    >
      {personas.map((p) => (
        <option key={p.id} value={p.id}>
          {p.label}
        </option>
      ))}
    </select>
  );
}
