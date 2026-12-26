import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

export default function ContactPage() {
  return (
    <main className="flex min-h-screen flex-col bg-white">
      <Header />
      <section className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 sm:px-6">
        <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">Get in touch</p>
        <h1 className="mt-3 text-4xl font-extrabold text-slate-900">Contact Us</h1>
        <p className="mt-5 leading-7 text-slate-600">
          Have a question about buying, selling, your account, or an order?
          We welcome your feedback.
        </p>
        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="font-bold text-slate-900">Marketplace support</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Please sign in and use the relevant dashboard to manage your profile,
            listings, orders, or seller application. For urgent payment questions,
            keep your order and transaction reference available.
          </p>
          <p className="mt-4 text-xs text-slate-500">
            A direct support email and message submission service are not configured yet.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="/login" className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white">Sign in</a>
            <a href="/listings" className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700">Browse marketplace</a>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
