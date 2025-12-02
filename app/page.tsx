import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
      {/* Hero Section */}
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="inline-flex items-center rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-sm font-medium text-blue-600">
          <span>New: AI-Powered Compliance Engine</span>
        </div>

        <h1 className="text-5xl font-bold tracking-tight text-[#1D1D1F] sm:text-7xl">
          Accessibility testing. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">
            Reimagined.
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-lg text-gray-500 sm:text-xl leading-relaxed">
          Automated WCAG compliance scanning for your websites and repositories.
          Catch issues early, ensure inclusivity, and ship with confidence.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            href="/sign-up"
            className="rounded-full bg-[#0071E3] px-8 py-3.5 text-base font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#0077ED] active:scale-95"
          >
            Get Started for Free
          </Link>
          <Link
            href="/contact"
            className="rounded-full bg-white px-8 py-3.5 text-base font-semibold text-[#1D1D1F] shadow-sm ring-1 ring-gray-200 transition-transform hover:bg-gray-50 hover:scale-105 active:scale-95"
          >
            Contact Sales
          </Link>
        </div>
      </div>

      {/* Feature Cards (Glassmorphism) */}
      <div className="mt-24 grid gap-8 sm:grid-cols-3 max-w-6xl w-full">
        <div className="glass-card rounded-2xl p-8 text-left transition-all hover:-translate-y-1">
          <div className="mb-4 h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-[#1D1D1F]">Lightning Fast</h3>
          <p className="mt-2 text-gray-500">Scan entire repositories in seconds with our optimized engine.</p>
        </div>

        <div className="glass-card rounded-2xl p-8 text-left transition-all hover:-translate-y-1">
          <div className="mb-4 h-12 w-12 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-[#1D1D1F]">92% Accuracy</h3>
          <p className="mt-2 text-gray-500">Benchmarked against industry standards for reliable results.</p>
        </div>

        <div className="glass-card rounded-2xl p-8 text-left transition-all hover:-translate-y-1">
          <div className="mb-4 h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center text-green-600">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-[#1D1D1F]">Detailed Reports</h3>
          <p className="mt-2 text-gray-500">Get actionable insights and code fixes for every violation.</p>
        </div>
      </div>
    </div>
  );
}
