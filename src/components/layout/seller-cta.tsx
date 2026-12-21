import Link from "next/link";

export default function SellerCTA() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-indigo-950 p-7 text-center text-white sm:p-10 md:flex-row md:p-12 md:text-left">
        <div>
          <h2 className="text-2xl font-black sm:text-3xl">
            Have something to sell?
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-200">
            Join Bechedaw, apply for a seller account, and start reaching
            customers through our marketplace.
          </p>
        </div>

        <Link
          href="/register"
          className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-orange-500 px-7 py-3 text-sm font-bold text-white transition hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-950"
        >
          Become a seller
        </Link>
      </div>
    </section>
  );
}