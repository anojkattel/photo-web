import { ArrowRight, Camera, Star, Image as ImageIcon } from "lucide-react";
import type { HomeContent } from "../UIModel/ui.home.model";
import { getImageURL } from "../utility/image.utility";

interface HomePageViewProps {
  home: HomeContent;
  preview?: boolean;
}

const getPublicImage = (image?: string | null) => {
  if (!image) return "";

  // Preserve local object URLs used for newly selected images.
  if (image.startsWith("blob:") || image.startsWith("data:")) {
    return image;
  }

  return getImageURL(image);
};

function HomePageView({ home, preview = false }: HomePageViewProps) {
  const headerImage = getPublicImage(home.header?.imageURL);
  const introductionImage = getPublicImage(home.introduction?.imageURL);
  const ctaImage = getPublicImage(home.callToAction?.imageURL);

  // In preview mode, prevent links from navigating away from the admin page.
  const linkProps = preview
    ? {
        onClick: (event: React.MouseEvent<HTMLAnchorElement>) => event.preventDefault(),
      }
    : {};

  return (
    <main className="overflow-hidden bg-white text-gray-900">
      {/* HERO SECTION */}
      <section
        className="relative flex min-h-[650px] items-center bg-cover bg-center px-6 py-24 sm:px-12 lg:px-20"
        style={{
          backgroundImage: headerImage
            ? `linear-gradient(90deg, rgba(0,0,0,.85), rgba(0,0,0,.35)), url("${headerImage}")`
            : "linear-gradient(120deg, #171717, #383024)",
        }}
      >
        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <div className="max-w-3xl">
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.3em] text-amber-400">
              {home.header?.eyebrow}
            </p>

            <h1 className="whitespace-pre-line text-4xl font-bold leading-tight text-white sm:text-6xl lg:text-7xl">
              {home.header?.title}
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-gray-200 sm:text-lg">
              {home.header?.description}
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              {home.header?.buttonText && (
                <a
                  href={home.header.buttonLink || "#"}
                  {...linkProps}
                  className="inline-flex items-center gap-3 rounded-xl bg-amber-400 px-7 py-4 text-sm font-bold text-black transition hover:bg-amber-300"
                >
                  {home.header.buttonText}
                  <ArrowRight size={18} />
                </a>
              )}

              {home.header?.secondaryButtonText && (
                <a
                  href={home.header.secondaryButtonLink || "#"}
                  {...linkProps}
                  className="rounded-xl border border-white/60 px-7 py-4 text-sm font-semibold text-white transition hover:bg-white hover:text-black"
                >
                  {home.header.secondaryButtonText}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-amber-400 via-amber-200 to-transparent" />
      </section>

      {/* INTRODUCTION SECTION */}
      <section className="px-6 py-20 sm:px-12 lg:px-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div className="relative">
            {introductionImage ? (
              <img
                src={introductionImage}
                alt="Photography studio introduction"
                className="h-[350px] w-full rounded-3xl object-cover shadow-xl sm:h-[500px]"
              />
            ) : (
              <div className="flex h-[350px] items-center justify-center rounded-3xl bg-gray-100 sm:h-[500px]">
                <Camera size={70} className="text-gray-300" />
              </div>
            )}

            <div className="absolute -bottom-5 -right-5 hidden rounded-2xl bg-amber-400 p-7 sm:block">
              <Camera size={38} className="text-black" />
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-600">
              {home.introduction?.eyebrow}
            </p>

            <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-5xl">
              {home.introduction?.title}
            </h2>

            <p className="mt-6 whitespace-pre-line text-base leading-8 text-gray-600">
              {home.introduction?.description}
            </p>

            {home.introduction?.buttonText && (
              <a
                href={home.introduction.buttonLink || "#"}
                {...linkProps}
                className="mt-8 inline-flex items-center gap-3 rounded-xl bg-gray-900 px-7 py-4 text-sm font-bold text-white transition hover:bg-amber-400 hover:text-black"
              >
                {home.introduction.buttonText}
                <ArrowRight size={18} />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* STATISTICS SECTION */}
      {!!home.statistics?.length && (
        <section className="bg-[#171717] px-6 py-16 text-white sm:px-12 lg:px-20">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 sm:grid-cols-4">
            {home.statistics.map((item) => (
              <div key={item.id} className="text-center">
                <p className="text-4xl font-bold text-amber-400 sm:text-5xl">{item.description}</p>
                <p className="mt-3 text-sm text-gray-300">{item.title}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SERVICES SECTION */}
      <section className="px-6 py-20 sm:px-12 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-600">
              {home.services?.eyebrow}
            </p>

            <h2 className="mt-4 text-3xl font-bold sm:text-5xl">{home.services?.title}</h2>

            <p className="mt-5 text-base leading-8 text-gray-600">{home.services?.description}</p>

            {home.services?.buttonText && (
              <a
                href={home.services.buttonLink || "#"}
                {...linkProps}
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 font-bold text-black transition hover:bg-amber-300"
              >
                {home.services.buttonText}
                <ArrowRight size={18} />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* GALLERY SECTION */}
      <section className="bg-[#F7F6F2] px-6 py-20 sm:px-12 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-600">
              {home.gallery?.eyebrow}
            </p>

            <h2 className="mt-4 text-3xl font-bold sm:text-5xl">{home.gallery?.title}</h2>

            <p className="mt-5 text-base leading-8 text-gray-600">{home.gallery?.description}</p>

            {home.gallery?.buttonText && (
              <a
                href={home.gallery.buttonLink || "#"}
                {...linkProps}
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gray-900 px-6 py-3 font-bold text-white transition hover:bg-amber-400 hover:text-black"
              >
                {home.gallery.buttonText}
                <ImageIcon size={18} />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US SECTION */}
      <section className="px-6 py-20 sm:px-12 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-600">
              {home.whyChooseUs?.eyebrow}
            </p>

            <h2 className="mt-4 text-3xl font-bold sm:text-5xl">{home.whyChooseUs?.title}</h2>

            <p className="mt-5 text-base leading-8 text-gray-600">
              {home.whyChooseUs?.description}
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {home.whyChooseUs?.features?.map((feature) => (
              <div
                key={feature.id}
                className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <Star className="text-amber-500" size={28} />

                <h3 className="mt-5 text-xl font-bold">{feature.title}</h3>

                <p className="mt-3 text-sm leading-7 text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION SECTION */}
      <section
        className="relative bg-cover bg-center px-6 py-24 text-center text-white sm:px-12 lg:px-20"
        style={{
          backgroundImage: ctaImage
            ? `linear-gradient(rgba(0,0,0,.82), rgba(0,0,0,.82)), url("${ctaImage}")`
            : "linear-gradient(120deg, #171717, #383024)",
        }}
      >
        <div className="relative z-10 mx-auto max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
            {home.callToAction?.eyebrow}
          </p>

          <h2 className="mt-5 text-3xl font-bold leading-tight sm:text-5xl">
            {home.callToAction?.title}
          </h2>

          <p className="mt-6 text-base leading-8 text-gray-300">{home.callToAction?.description}</p>

          {home.callToAction?.buttonText && (
            <a
              href={home.callToAction.buttonLink || "#"}
              {...linkProps}
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-amber-400 px-8 py-4 font-bold text-black transition hover:bg-amber-300"
            >
              {home.callToAction.buttonText}
              <ArrowRight size={19} />
            </a>
          )}
        </div>
      </section>
    </main>
  );
}

export default HomePageView;
