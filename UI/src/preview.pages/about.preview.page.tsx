import { Link } from "react-router-dom";
import type { AboutContentPublic } from "../UIModel/ui.about.model";
import { getImageURL } from "../utility/image.utility";

type AboutPageViewProps = {
  about: AboutContentPublic;
  preview?: boolean;
};

function AboutPageView({ about, preview = false }: AboutPageViewProps) {
  const displayImageURL = getImageURL(about.imageURL);

  return (
    <div className="bg-white text-gray-900">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gray-950">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2 md:py-32">
          <div>
            <p className="mb-5 text-sm font-bold uppercase tracking-[0.3em] text-amber-500">
              About US
            </p>

            <h1 className="text-5xl font-bold leading-tight text-white md:text-7xl">
              {about.title}
            </h1>

            <p className="mt-7 max-w-lg leading-8 text-gray-400">{about.subTitle}</p>

            <Link
              to={about?.buttonLink ?? ""}
              onClick={preview ? (event) => event.preventDefault() : undefined}
              className="mt-9 inline-flex rounded-full bg-amber-600 px-8 py-4 font-semibold text-white transition hover:bg-amber-700"
            >
              {about.buttonText} →
            </Link>
          </div>

          <div className="relative">
            {displayImageURL ? (
              <img
                src={displayImageURL}
                alt="Professional photography camera"
                className="h-[420px] w-full rounded-2xl object-cover shadow-2xl md:h-[520px]"
              />
            ) : (
              <div className="flex h-[420px] items-center justify-center rounded-2xl bg-gray-800 text-gray-400 md:h-[520px]">
                No image uploaded
              </div>
            )}

            <div className="absolute -bottom-6 -left-4 rounded-xl bg-amber-600 p-6 text-white shadow-xl md:-left-8">
              <p className="text-4xl font-bold">{about.yearsOfExperiance}</p>
              <p className="mt-1 text-sm">Years of creativity</p>
            </div>
          </div>
        </div>
      </section>

      {/* OUR STORY */}
      <section className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-24 md:grid-cols-2">
        <div className="grid grid-cols-2 gap-4">
          <img
            src="https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=700"
            alt="Photographer working"
            className="h-64 w-full rounded-2xl object-cover"
          />

          <img
            src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=700"
            alt="Wedding photography"
            className="mt-12 h-64 w-full rounded-2xl object-cover"
          />
        </div>

        <div>
          <p className="font-bold uppercase tracking-widest text-amber-600">Our Story</p>

          <h2 className="mt-4 text-4xl font-bold leading-tight md:text-5xl">{about.storyTitle}</h2>

          <p className="mt-6 whitespace-pre-line leading-8 text-gray-600">
            {about.storyDescription}
          </p>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="bg-gray-950 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 text-center">
            <p className="font-bold uppercase tracking-widest text-amber-500">Our Achievements</p>

            <h2 className="mt-3 text-3xl font-bold text-white md:text-4xl">
              Numbers Behind Our Journey
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {(about.stats ?? []).map((stat) => (
              <div key={stat.title} className="text-center">
                <h3 className="text-4xl font-bold text-amber-500 md:text-5xl">
                  {stat.description}
                </h3>

                <p className="mt-3 text-sm text-gray-400">{stat.title}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MISSION & VISION */}
      <section className="mx-auto grid max-w-7xl gap-6 px-6 py-24 md:grid-cols-2">
        <div className="rounded-3xl bg-amber-50 p-10">
          <span className="text-4xl text-amber-600">✦</span>

          <h2 className="mt-5 text-3xl font-bold">Our Mission</h2>

          <p className="mt-5 whitespace-pre-line leading-8 text-gray-600">{about.mission}</p>
        </div>

        <div className="rounded-3xl bg-gray-100 p-10">
          <span className="text-4xl text-amber-600">◎</span>

          <h2 className="mt-5 text-3xl font-bold">Our Vision</h2>

          <p className="mt-5 whitespace-pre-line leading-8 text-gray-600">{about.vision}</p>
        </div>
      </section>

      {/* OUR VALUES */}
      <section className="bg-gray-50 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="font-bold uppercase tracking-widest text-amber-600">
              What Makes Us Different
            </p>

            <h2 className="mt-4 text-4xl font-bold">Our Core Values</h2>

            <p className="mt-4 leading-7 text-gray-500">
              Everything we create is guided by the values we believe in.
            </p>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {(about.values ?? []).map((value, index) => (
              <div
                key={value.id}
                className="rounded-2xl bg-white p-9 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-amber-100 text-3xl text-amber-600">
                  {["✦", "♡", "◈"][index % 3]}
                </div>

                <h3 className="mt-6 text-2xl font-bold">{value.title}</h3>

                <p className="mt-4 whitespace-pre-line leading-7 text-gray-500">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="bg-amber-600 px-6 py-20 text-center">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-4xl font-bold text-white md:text-5xl">
            Let's Create Something Beautiful Together.
          </h2>

          <p className="mt-5 leading-7 text-amber-50">
            Have a special moment to capture? Let's turn your ideas into timeless memories.
          </p>

          <Link
            to="/contact"
            onClick={preview ? (event) => event.preventDefault() : undefined}
            className="mt-9 inline-block rounded-full bg-white px-9 py-4 font-bold text-amber-700 transition hover:bg-gray-100"
          >
            Contact Our Team →
          </Link>
        </div>
      </section>
    </div>
  );
}

export default AboutPageView;
