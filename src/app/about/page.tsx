import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

export default function AboutPage() {
  return (
    <main className="flex min-h-screen flex-col bg-white">
      <Header />
      <section className="mx-auto w-full max-w-5xl flex-1 px-4 py-16 sm:px-6">
        <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">About Bechedaw</p>
        <h1 className="mt-3 text-4xl font-extrabold text-slate-900">A better place to buy and sell.</h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-600">
          Bechedaw is an online marketplace designed to connect buyers and sellers.
          Discover products, explore categories, and manage your buying or selling
          activities through one convenient platform.
        </p>
        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {[
            ["Discover", "Explore products across marketplace categories."],
            ["Shop", "Find products and complete purchases securely."],
            ["Sell", "Apply to become a seller and manage your listings."]
          ].map(([title, description]) => (
            <article key={title} className="rounded-2xl border border-slate-200 p-6">
              <h2 className="text-xl font-bold text-slate-900">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
            </article>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
