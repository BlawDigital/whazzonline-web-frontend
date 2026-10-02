import { MessageCircleMore } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import { useStartConversationMutation } from "../../../api/messaging.api";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { CommerceLayout } from "../../checkout/components/CommerceLayout";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";

export default function StartChatPage() {
  const navigate = useNavigate();
  const { vendorId = "" } = useParams();
  const [searchParams] = useSearchParams();
  const [startConversation] = useStartConversationMutation();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!vendorId || started.current) return;
    started.current = true;
    startConversation({
      vendorId,
      ...(searchParams.get("productId")
        ? { productId: searchParams.get("productId")!, quantity: 1 }
        : {}),
    })
      .unwrap()
      .then((conversation) =>
        navigate(`/chat/${conversation.id}`, { replace: true }),
      )
      .catch((requestError) =>
        setError(
          getApiErrorMessage(
            requestError,
            "We could not start this conversation right now. Please try again.",
          ),
        ),
      );
  }, [navigate, searchParams, startConversation, vendorId]);

  return (
    <CommerceLayout>
      <main className="mx-auto grid min-h-[62vh] w-full max-w-xl place-items-center px-5 text-center">
        <div>
          <MessageCircleMore className="mx-auto text-[#20ad65]" size={42} />
          {error ? (
            <h1 className="mt-4 text-xl font-semibold">
              Conversation unavailable
            </h1>
          ) : (
            <LoadingSkeleton
              variant="inline"
              label="Opening chat"
              className="mt-4"
            />
          )}
          {error ? (
            <>
              <p className="mt-3 text-sm leading-6 text-[#777]">{error}</p>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="mt-5 rounded-full bg-[#20ad65] px-6 py-3 text-sm font-semibold text-white"
              >
                Go back
              </button>
            </>
          ) : null}
        </div>
      </main>
    </CommerceLayout>
  );
}
