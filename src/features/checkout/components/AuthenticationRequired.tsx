import { LockKeyhole } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import { CommerceLayout } from "./CommerceLayout";

export function AuthenticationRequired() {
  const location = useLocation();
  const navigate = useNavigate();
  const returnState = { from: location };

  return (
    <CommerceLayout>
      <main className="mx-auto grid min-h-[62vh] w-full max-w-[1600px] place-items-center px-5 py-16 sm:px-8">
        <section className="w-full max-w-md rounded-3xl border border-[#e8e8e8] bg-white p-7 text-center shadow-[0_18px_55px_rgba(0,0,0,0.09)] sm:p-10">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#e8f8ef] text-[#20ad65]">
            <LockKeyhole size={24} />
          </div>
          <h1 className="mt-5 text-2xl font-semibold">Sign in to continue</h1>
          <p className="mt-3 text-sm leading-6 text-[#6f6f6f]">
            Create an account or sign in to securely continue. Your cart will
            still be here when you return.
          </p>
          <button
            type="button"
            onClick={() => navigate("/auth/login", { state: returnState })}
            className="mt-7 h-12 w-full rounded-full bg-[#1d1d1d] text-sm font-semibold text-white hover:bg-black"
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => navigate("/auth/register", { state: returnState })}
            className="mt-3 h-12 w-full rounded-full bg-[#24b56a] text-sm font-semibold text-white hover:bg-[#1f9e5d]"
          >
            Create account
          </button>
          <button
            type="button"
            onClick={() => navigate("/vendors")}
            className="mt-5 text-sm font-medium text-[#555] hover:text-black"
          >
            Continue browsing
          </button>
        </section>
      </main>
    </CommerceLayout>
  );
}
