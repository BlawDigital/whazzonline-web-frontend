import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import {
  VendorPolicyDownload,
  VendorPolicyHeader,
} from "../../../../shared/legal/VendorPolicyPresentation";
import {
  vendorPolicyPath,
  vendorPolicyPreview,
} from "../../../../shared/legal/vendorPolicy";

export function StoreSetupTerms({
  accepted,
  onAcceptanceChange,
  onBack,
  onContinue,
}: {
  accepted: boolean;
  onAcceptanceChange: (accepted: boolean) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  return (
    <main className="vendor-policy min-h-dvh">
      <form
        className="vendor-policy__content"
        onSubmit={(event) => {
          event.preventDefault();
          if (accepted) onContinue();
        }}
      >
        <VendorPolicyHeader onBack={onBack} />
        <div className="vendor-policy__card vendor-policy__preview">
          {vendorPolicyPreview}{" "}
          <Link
            className="vendor-policy__read-more"
            to={vendorPolicyPath}
            target="_blank"
            rel="noreferrer"
          >
            Read more...
          </Link>
        </div>
        <div className="vendor-policy__footer">
          <div className="vendor-policy__consent">
            <div className="vendor-policy__checkbox">
              <input
                id="vendor-policy-consent"
                type="checkbox"
                aria-labelledby="vendor-policy-consent-text"
                checked={accepted}
                onChange={(event) => onAcceptanceChange(event.target.checked)}
              />
              {accepted && (
                <Check size={17} strokeWidth={1.5} aria-hidden="true" />
              )}
            </div>
            <div id="vendor-policy-consent-text">
              <label htmlFor="vendor-policy-consent">
                I have read and agree to the
              </label>{" "}
              <Link to={vendorPolicyPath} target="_blank" rel="noreferrer">
                Vendor Terms and Policy
              </Link>
            </div>
          </div>
          <button
            className="vendor-policy__continue"
            type="submit"
            disabled={!accepted}
          >
            Accept &amp; Continue
          </button>
          <VendorPolicyDownload />
        </div>
      </form>
    </main>
  );
}
