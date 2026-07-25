import { Link } from "react-router-dom";
import oneCalcLogo from "@/assets/onecalc-logo.png";

const navigationLinks = [
  { to: "/#calculators", label: "All calculators" },
  { to: "/loan-emi-calculator", label: "Finance" },
  { to: "/bmi-calculator", label: "Health" },
  { to: "/unit-converter", label: "Conversions" },
  { to: "/guides/loan-emi", label: "Guides" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/95 backdrop-blur">
      <div className="container mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3">
        <Link
          className="flex shrink-0 items-center gap-2 font-bold tracking-tight"
          to="/"
          aria-label="CalculatorApps home"
        >
          <img
            src={oneCalcLogo}
            alt=""
            aria-hidden="true"
            className="h-9 w-9 rounded-lg"
          />
          <span className="text-gradient text-lg">CalculatorApps</span>
        </Link>

        <nav
          className="hidden items-center gap-5 text-sm text-muted-foreground lg:flex"
          aria-label="Primary navigation"
        >
          {navigationLinks.map((link) => (
            <Link
              key={link.to}
              className="transition-colors hover:text-primary"
              to={link.to}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      <nav
        className="container mx-auto flex max-w-7xl gap-5 overflow-x-auto px-4 pb-3 text-sm text-muted-foreground lg:hidden"
        aria-label="Mobile navigation"
      >
        {navigationLinks.map((link) => (
          <Link
            key={link.to}
            className="shrink-0 transition-colors hover:text-primary"
            to={link.to}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
