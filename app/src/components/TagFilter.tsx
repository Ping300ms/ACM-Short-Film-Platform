interface Props {
  tags: string[];
  selected: string | null;
  onChange: (tag: string | null) => void;
}

export function TagFilter({ tags, selected, onChange }: Props) {
  if (tags.length === 0) return null;

  return (
    <div className="tag-filter" role="group" aria-label="Filtrer par tag">
      <button
        className={`tag tag--filter${selected === null ? ' tag--active' : ''}`}
        onClick={() => onChange(null)}
      >
        Tous
      </button>
      {tags.map((tag) => (
        <button
          key={tag}
          className={`tag tag--filter${selected === tag ? ' tag--active' : ''}`}
          onClick={() => onChange(selected === tag ? null : tag)}
        >
          {tag}
        </button>
      ))}
    </div>
  );
}
