import { Link } from "react-router-dom";

interface ContentReviewNoteProps {
  reviewFocus: string;
}

export function ContentReviewNote({ reviewFocus }: ContentReviewNoteProps) {
  return (
    <aside
      className="rounded-xl border border-border/60 bg-background-secondary/30 p-4 text-sm text-muted-foreground"
      aria-label="Content review information"
    >
      <p>
        <strong className="text-foreground">Reviewed July 25, 2026:</strong>{" "}
        Maintained by{" "}
        <Link className="text-primary hover:underline" to="/about">
          Amit Jadhav
        </Link>{" "}
        with a review focused on {reviewFocus}. See the{" "}
        <Link className="text-primary hover:underline" to="/editorial-policy">
          editorial and correction process
        </Link>
        .
      </p>
    </aside>
  );
}
