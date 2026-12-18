import { ChevronLeft, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import {
  downloadVendorPolicy,
  vendorPolicyTitle,
  vendorPolicyUpdated,
} from "./vendorPolicy";
import "./vendorPolicy.css";

export function VendorPolicyHeader({ onBack }: { onBack?: () => void }) {
  const chevron = (
    <ChevronLeft size={23} strokeWidth={1.5} aria-hidden="true" />
  );
  return (
    <header className="vendor-policy__header">
      {onBack ? (
        <button
          type="button"
          className="vendor-policy__back"
          aria-label="Back"
          onClick={onBack}
        >
          {chevron}
        </button>
      ) : (
        <Link to="/" className="vendor-policy__back" aria-label="Back to home">
          {chevron}
        </Link>
      )}
      <div>
        <h1>{vendorPolicyTitle}</h1>
        <p className="vendor-policy__updated">
          Last updated:{vendorPolicyUpdated}
        </p>
      </div>
    </header>
  );
}

export function VendorPolicyDownload() {
  return (
    <button
      type="button"
      className="vendor-policy__download"
      onClick={downloadVendorPolicy}
    >
      <span className="vendor-policy__pdf-icon" aria-hidden="true">
        <FileText size={19} strokeWidth={1.8} />
        <span>PDF</span>
      </span>
      Download full PDF
    </button>
  );
}
