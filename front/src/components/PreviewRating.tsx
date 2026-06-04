import { StarIcon } from "@heroicons/react/20/solid";

type PreviewRatingProps = {
  value?: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onChange?: (value: number) => void;
};

const sizeClass = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
};

const PreviewRating = ({ value = 0, size = "md", interactive = false, onChange }: PreviewRatingProps) => {
  const roundedValue = Math.round(value);

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((rating) => {
        const filled = rating <= roundedValue;
        const IconWrapper = interactive ? "button" : "span";

        return (
          <IconWrapper
            key={rating}
            type={interactive ? "button" : undefined}
            onClick={interactive ? () => onChange?.(rating) : undefined}
            className={interactive ? "rounded p-0.5 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-indigo-100" : ""}
          >
            <StarIcon
              className={`${sizeClass[size]} ${filled ? "text-amber-400" : "text-slate-200"}`}
              aria-hidden="true"
            />
          </IconWrapper>
        );
      })}
    </div>
  );
};

export default PreviewRating;
