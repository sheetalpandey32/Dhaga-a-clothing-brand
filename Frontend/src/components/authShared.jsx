
// Shared building blocks for the login and signup pages.

export function AuthCard({ title, subtitle, benefits = [], children }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f3f1f2] px-4 py-10">
      <div className="w-full max-w-560px rounded-[28px] bg-white px-6 py-10 shadow-[0_10px_40px_rgba(0,0,0,0.08)] sm:px-11">
        {/* Avatar */}
        <div className="mx-auto flex h-78px w-78px items-center justify-center rounded-full bg-[#e8e6dc] text-[#524811]">
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
          </svg>
        </div>

        {/* Heading */}
        <h1 className="mt-6 text-center text-[32px] font-extrabold tracking-tight text-[#1f1a24]">
          {title}
        </h1>
        <p className="mt-2 text-center text-base text-neutral-500">{subtitle}</p>

        {/* Benefits box */}
        {benefits.length > 0 && (
          <ul className="mt-7 space-y-3 rounded-2xl bg-[#f4f2ee] px-6 py-5">
            {benefits.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 text-[15px] font-medium text-[#1f1a24]"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#524811"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12.5l4.5 4.5L19 7" />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-7">{children}</div>
      </div>
    </main>
  );
}

export function GoogleButton({ onClick, children = "Continue with Google", disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex h-16 w-full items-center justify-center gap-3 rounded-2xl border border-neutral-200 bg-white text-[17px] font-medium text-neutral-700 transition hover:bg-neutral-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#524811] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <svg width="24" height="24" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
        <path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
        <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
      </svg>
      {children}
    </button>
  );
}

export function OrDivider() {
  return (
    <div className="my-7 flex items-center gap-4" role="separator">
      <span className="h-px flex-1 bg-neutral-200" />
      <span className="text-sm font-bold tracking-wider text-neutral-400">OR</span>
      <span className="h-px flex-1 bg-neutral-200" />
    </div>
  );
}

export function Field({ label, id, type = "text", error, ...props }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-[13px] font-bold uppercase tracking-wide text-neutral-500"
      >
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        aria-invalid={error ? "true" : undefined}
        className={`h-58px w-full rounded-2xl border bg-white px-4 text-base text-[#1f1a24] outline-none transition placeholder:text-neutral-300 focus:border-[#524811] focus:ring-2 focus:ring-[#524811]/20 ${
          error ? "border-red-400" : "border-neutral-200"
        }`}
        {...props}
      />
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  );
}

export function PrimaryButton({ loading, children, ...props }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="h-16 w-full rounded-2xl bg-[#524811] text-lg font-bold text-white transition hover:bg-[#40380d] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#524811] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
      {...props}
    >
      {loading ? "Please wait…" : children}
    </button>
  );
}

export function FormError({ message }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {message}
    </div>
  );
}