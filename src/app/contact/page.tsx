import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

export default function ContactPage() {
  return (
    <main className="flex min-h-screen flex-col bg-white">
      <Header />

      <section className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 sm:px-6">
        <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">
          Get in touch
        </p>

        <h1 className="mt-3 text-4xl font-extrabold text-slate-900">
          Contact Us
        </h1>

        <p className="mt-5 leading-7 text-slate-600">
          Have a question about buying, selling, your account, or an order?
          We welcome your feedback.
        </p>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="text-xl font-bold text-slate-900">
            Marketplace Support
          </h2>

          <p className="mt-3 text-sm leading-7 text-slate-600">
            For account, listing, order, and seller application management,
            please use the relevant dashboard. For payment-related questions,
            keep your order and transaction reference available.
          </p>

          <p className="mt-4 text-sm leading-6 text-slate-500">
            Direct support email and online message submission are not
            currently available.
          </p>

          <div className="mt-6">
            <a
              href="/listings"
              className="inline-flex rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Browse Marketplace
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
