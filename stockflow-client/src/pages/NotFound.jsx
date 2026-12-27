import { Link } from "react-router-dom";
import { FiCompass } from "react-icons/fi";
import { Button, Card, PageHeader } from "../components/ui";

export default function NotFound() {
  return (
    <div className="space-y-4">
      <PageHeader title="Page not found" />
      <Card className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <span className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-primary-soft text-primary">
          <FiCompass size={24} />
        </span>
        <h2 className="text-[20px] font-semibold text-ink">This page doesn’t exist</h2>
        <p className="mt-1 max-w-sm text-[13px] text-muted">
          The link may be outdated or the page may have been moved. Head back to your dashboard to continue.
        </p>
        <Link to="/" className="mt-5">
          <Button>Go to dashboard</Button>
        </Link>
      </Card>
    </div>
  );
}
