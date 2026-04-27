import Link from "next/link";
import { SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";

export default async function Home() {
  const { userId } = await auth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 to-purple-700 p-6">
      <div className="bg-white/95 backdrop-blur-xl p-8 md:p-12 rounded-3xl border border-white/30 shadow-2xl w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
            Welcome Back
          </h1>
          <p className="text-slate-500">Login to manage student results</p>
        </div>

        <div className="space-y-4">
          {!userId ? (
            <div className="flex flex-col gap-4">
              <SignInButton mode="modal">
                <button className="w-full py-3.5 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-[0.98] flex items-center justify-center">
                  Sign In to Dashboard
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="w-full py-3.5 px-6 bg-white hover:bg-slate-50 text-indigo-600 font-semibold rounded-xl border border-indigo-100 transition-all active:scale-[0.98] flex items-center justify-center">
                  Create Admin Account
                </button>
              </SignUpButton>
            </div>
          ) : (
            <>
              <Link 
                href="/dashboard"
                className="w-full py-3.5 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-[0.98] flex items-center justify-center text-center"
              >
                Go to Dashboard
              </Link>
              <div className="flex justify-center mt-4">
                <UserButton />
              </div>
            </>
          )}
        </div>

        <div className="mt-8 bg-sky-50 border border-sky-100 rounded-2xl p-5">
          <div className="flex gap-3">
            <span className="text-xl">💡</span>
            <div>
              <p className="text-sky-700 font-bold text-xs uppercase tracking-wider mb-1">
                Demo Access
              </p>
              <p className="text-sky-800 text-sm">
                Use Clerk to sign in as an administrator to manage subjects and results.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-slate-100 text-center">
          <p className="text-slate-500 text-sm mb-4 font-medium">
            Are you a student?
          </p>
          <Link 
            href="/portal"
            className="inline-flex w-full py-3.5 px-6 bg-white hover:bg-slate-50 text-indigo-600 font-semibold rounded-xl border border-indigo-100 transition-all active:scale-[0.98] items-center justify-center"
          >
            Check Your Result
          </Link>
        </div>
      </div>
    </div>
  );
}
