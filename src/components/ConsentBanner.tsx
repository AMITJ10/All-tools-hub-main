import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const storageKey = "calculatorapps-consent-v1";

type ConsentChoice = "accepted" | "rejected";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const updateGoogleConsent = (choice: ConsentChoice) => {
  const granted = choice === "accepted" ? "granted" : "denied";
  window.gtag?.("consent", "update", {
    ad_storage: granted,
    analytics_storage: granted,
    ad_user_data: granted,
    ad_personalization: granted,
  });
};

export function ConsentBanner() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const savedChoice = localStorage.getItem(storageKey) as ConsentChoice | null;
    if (savedChoice === "accepted" || savedChoice === "rejected") {
      updateGoogleConsent(savedChoice);
      return;
    }

    setIsOpen(true);
  }, []);

  const saveChoice = (choice: ConsentChoice) => {
    localStorage.setItem(storageKey, choice);
    updateGoogleConsent(choice);
    setIsOpen(false);
  };

  if (!isOpen) {
    return null;
  }

  return (
    <section
      className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-3xl rounded-2xl border border-border bg-background p-5 shadow-large"
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-title"
      aria-describedby="consent-description"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 id="consent-title" className="font-semibold">
            Your privacy choices
          </h2>
          <p
            id="consent-description"
            className="mt-1 text-sm leading-6 text-muted-foreground"
          >
            CalculatorApps uses Google Analytics and may use Google AdSense.
            Rejecting keeps advertising and analytics storage disabled. Read
            the{" "}
            <Link className="text-primary hover:underline" to="/privacy">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
        <div className="flex shrink-0 gap-3">
          <Button variant="outline" onClick={() => saveChoice("rejected")}>
            Reject
          </Button>
          <Button onClick={() => saveChoice("accepted")}>Accept</Button>
        </div>
      </div>
    </section>
  );
}
