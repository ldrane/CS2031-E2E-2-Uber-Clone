// Selector de calificación 1-5 estrellas. Es un componente controlado:
// recibe el valor y el setter por props (patrón "value + onChange" visto
// para formularios en clase), no maneja su propio estado interno.

interface StarRatingProps {
  value: number;
  onChange: (value: number) => void;
}

export default function StarRating({ value, onChange }: StarRatingProps) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          aria-label={`${star} estrellas`}
          className={`text-2xl transition ${
            star <= value ? 'text-amber-400' : 'text-neutral-300'
          }`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
