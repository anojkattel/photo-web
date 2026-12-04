import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

const categories = [
  "All Articles",
  "Photography Tips",
  "Camera Guide",
  "Events",
  "Portraits",
  "Editing",
];

const blogs = [
  {
    id: 1,
    title: "10 Photography Tips Every Beginner Should Know",
    category: "Photography Tips",
    author: "LensStudio Team",
    date: "November 05, 2026",
    readTime: "6 min read",
    featured: true,
    image:
      "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?auto=format&fit=crop&w=1400&q=85",
    excerpt:
      "Discover the essential photography techniques that will help you take better pictures and develop your creative eye.",
    content: `Photography is more than simply pointing a camera and pressing the shutter. It is about understanding light, composition, timing, and storytelling.

1. Understand natural light. Soft morning and evening light can create beautiful photographs.
2. Learn the exposure triangle. Understand ISO, aperture, and shutter speed.
3. Follow the rule of thirds. Place important subjects away from the center when it improves composition.
4. Focus on your subject. Make sure the most important part of your image is sharp.
5. Experiment with different angles. A fresh perspective can transform an ordinary photograph.
6. Keep your background clean. Remove distracting objects whenever possible.
7. Practice regularly. Consistency helps you develop your photographic eye.
8. Learn to use manual mode. It gives you more control over your camera.
9. Edit carefully. Enhance your images without losing their natural appearance.
10. Tell a story. The strongest photographs communicate emotion and meaning.

Remember: great photography comes from creativity, observation, and practice.`,
  },
  {
    id: 2,
    title: "Choosing the Right Camera for Your Photography Journey",
    category: "Camera Guide",
    author: "Alex Morgan",
    date: "October 28, 2026",
    readTime: "8 min read",
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85",
    excerpt:
      "Explore DSLR, mirrorless, and compact cameras to understand which camera suits your style and budget.",
    content: `Choosing a camera can feel overwhelming because there are so many options available.

Mirrorless cameras are popular because they offer compact bodies, excellent autofocus, and advanced video features.

DSLR cameras remain useful for photographers who prefer optical viewfinders, traditional handling, and a wide selection of compatible lenses.

Compact cameras are convenient for travel and everyday photography.

Before buying a camera, consider:
- Your photography goals.
- Your budget.
- Sensor size and image quality.
- Autofocus performance.
- Lens availability.
- Battery life and ergonomics.
- Video requirements.

The best camera is not necessarily the most expensive one. Choose a camera that fits your needs and encourages you to take more photographs.`,
  },
  {
    id: 3,
    title: "How to Capture Magical Wedding Moments",
    category: "Events",
    author: "Sophia Williams",
    date: "October 20, 2026",
    readTime: "7 min read",
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85",
    excerpt:
      "Learn how professional wedding photographers capture genuine emotions, beautiful details, and unforgettable memories.",
    content: `Wedding photography is about documenting a story rather than simply collecting beautiful portraits.

Preparation is essential. Understand the wedding schedule, visit the venue when possible, and discuss important moments with the couple.

Important moments to capture include:
- The preparation and getting-ready moments.
- The first look and emotional reactions.
- The wedding ceremony.
- Family and group portraits.
- Candid guest interactions.
- Wedding decorations and small details.
- The first dance and celebration.

Use a combination of wide shots, medium shots, and close-ups to tell the complete story.

Always prepare backup batteries, memory cards, and equipment. A second camera body can also be valuable for important events.

Most importantly, remain observant. Some of the best wedding photographs happen between planned moments.`,
  },
  {
    id: 4,
    title: "Mastering Portrait Photography with Natural Light",
    category: "Portraits",
    author: "Daniel Carter",
    date: "October 14, 2026",
    readTime: "5 min read",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85",
    excerpt:
      "Create beautiful and expressive portraits using window light, outdoor shade, and simple lighting techniques.",
    content: `Natural light can create beautiful portraits without requiring expensive lighting equipment.

Window light is an excellent starting point. Place your subject near a window and experiment with the direction of light.

Try these techniques:
- Use soft window light for gentle portraits.
- Photograph outdoors during golden hour.
- Find open shade to avoid harsh sunlight.
- Use a reflector to brighten shadows.
- Choose a background that complements your subject.
- Communicate with your subject to create natural expressions.

Pay attention to the direction and quality of light. Small changes in positioning can make a significant difference.

Great portraits are a combination of flattering light, thoughtful composition, and genuine human connection.`,
  },
  {
    id: 5,
    title: "The Best Camera Lenses for Stunning Photography",
    category: "Camera Guide",
    author: "LensStudio Team",
    date: "October 08, 2026",
    readTime: "9 min read",
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85",
    excerpt:
      "Understand prime, zoom, wide-angle, and telephoto lenses and discover when to use each type.",
    content: `A camera lens plays a major role in the appearance and perspective of your photographs.

Prime lenses have a fixed focal length and are often appreciated for their sharpness and wide apertures.

Zoom lenses offer flexibility because you can change focal lengths without changing lenses.

Wide-angle lenses are useful for landscapes, architecture, and environmental portraits.

Telephoto lenses help photograph distant subjects and create compressed perspectives.

Portrait photographers often enjoy 50mm, 85mm, and similar focal lengths, depending on their camera sensor and shooting style.

When choosing a lens, consider:
- Your camera mount.
- Sensor compatibility.
- Aperture.
- Focal length.
- Image stabilization.
- Weight and budget.

A well-chosen lens can help you develop a distinctive photographic style.`,
  },
  {
    id: 6,
    title: "Golden Hour Photography: The Secret to Beautiful Images",
    category: "Photography Tips",
    author: "Emma Wilson",
    date: "September 30, 2026",
    readTime: "5 min read",
    image:
      "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1200&q=85",
    excerpt:
      "Discover why photographers love sunrise and sunset and how to use warm natural light creatively.",
    content: `Golden hour is the period shortly after sunrise or before sunset when sunlight is softer and often warmer.

This light can create beautiful photographs with gentle shadows and attractive highlights.

Useful techniques:
- Plan your location before the golden hour begins.
- Position your subject with the sunlight behind or beside them.
- Experiment with silhouettes.
- Use exposure compensation when necessary.
- Watch your white balance.
- Try backlighting for a glowing effect.

Golden hour is especially useful for portraits, couples, wedding photography, and landscapes.

Remember that the exact timing depends on your location, season, and weather.`,
  },
  {
    id: 7,
    title: "How to Photograph Family Events and Gatherings",
    category: "Events",
    author: "Michael Brown",
    date: "September 22, 2026",
    readTime: "6 min read",
    image:
      "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1200&q=85",
    excerpt:
      "Capture genuine smiles, family connections, and special celebrations with these practical photography ideas.",
    content: `Family events are full of meaningful moments. The challenge is capturing them naturally while remaining part of the celebration.

Start by identifying important family members and important moments.

Capture:
-          Family group photographs.
- Candid conversations.
- Children playing.
- Decorations and food.
- Emotional reactions.
- Birthday cakes and celebrations.
- Grandparents and different generations together.

Use a flexible zoom lens when you need to photograph moments from a distance.

For group portraits, make sure everyone's face is visible and use a suitable aperture to keep the group in focus.

Do not photograph only posed moments. The small, spontaneous interactions often become the most treasured memories.`,
  },
  {
    id: 8,
    title: "Photo Editing Basics: From Raw to Beautiful",
    category: "Editing",
    author: "Olivia James",
    date: "September 15, 2026",
    readTime: "8 min read",
    image:
      "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=85",
    excerpt:
      "Learn how exposure, contrast, color grading, and cropping can transform your photographs.",
    content: `Editing is an important part of a modern photography workflow. It helps you refine your photographs while maintaining your original creative intention.

Start with basic adjustments:
- Correct exposure.
- Adjust white balance.
- Improve contrast.
- Recover highlights where possible.
- Open shadow details carefully.
- Crop for stronger composition.
- Adjust saturation and vibrance.
- Apply subtle sharpening.

Popular editing applications include Adobe Lightroom, Adobe Photoshop, and Capture One.

Avoid excessive editing. Natural skin tones, balanced colors, and realistic details often produce more timeless results.

Develop a consistent editing style so your photography collection feels cohesive.`,
  },
  {
    id: 9,
    title: "The Art of Street Photography",
    category: "Photography Tips",
    author: "Noah Anderson",
    date: "September 08, 2026",
    readTime: "6 min read",
    image:
      "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=1200&q=85",
    excerpt:
      "Discover how to find interesting moments, use urban backgrounds, and tell everyday stories through photography.",
    content: `Street photography is about observing everyday life and finding meaningful moments in ordinary environments.

Look for interesting light, geometry, movement, and human interaction.

Helpful ideas:
- Explore familiar streets at different times.
- Observe shadows and reflections.
- Look for interesting architectural backgrounds.
- Practice anticipation and timing.
- Experiment with different focal lengths.
- Respect people's privacy and local photography rules.

A compelling street photograph often communicates a story without needing an explanation.

Patience and observation are two of the most valuable skills for street photographers.`,
  },
  {
    id: 10,
    title: "Creative Birthday Photography Ideas",
    category: "Events",
    author: "Sophia Williams",
    date: "August 29, 2026",
    readTime: "5 min read",
    image:
      "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=85",
    excerpt:
      "Make birthday photographs more memorable with creative portraits, decoration details, and candid moments.",
    content: `Birthday photography offers plenty of opportunities to capture joyful and colorful memories.

Before the event, discuss the theme, decoration, schedule, and important people with the host.

Creative photographs to capture:
- The birthday person's portraits.
- Cake and candle details.
- Family group photographs.
- Friends enjoying the celebration.
- Candid laughter and reactions.
- Decoration and venue details.
- The cake-cutting moment.

Try using a combination of wide environmental shots and close-up portraits.

Most importantly, capture the personality of the birthday celebration instead of relying only on standard poses.`,
  },
  {
    id: 11,
    title: "Understanding Aperture, Shutter Speed and ISO",
    category: "Camera Guide",
    author: "Daniel Carter",
    date: "August 20, 2026",
    readTime: "10 min read",
    image:
      "https://images.unsplash.com/photo-1502982720700-bfff97f2ecac?auto=format&fit=crop&w=1200&q=85",
    excerpt:
      "Understand the exposure triangle and learn how three essential camera settings work together.",
    content: `The exposure triangle consists of aperture, shutter speed, and ISO. These three settings control how your camera captures light.

Aperture controls the lens opening. A wider aperture allows more light and can create a shallow depth of field.

Shutter speed controls how long the sensor receives light. Fast shutter speeds freeze motion, while slower shutter speeds can create motion blur.

ISO controls the sensor's light sensitivity. Higher ISO settings can help in low light but may introduce image noise.

The key is understanding how changing one setting affects the others.

Practice photographing the same scene using different combinations to understand exposure creatively.`,
  },
  {
    id: 12,
    title: "How to Build Your First Photography Portfolio",
    category: "Photography Tips",
    author: "LensStudio Team",
    date: "August 12, 2026",
    readTime: "7 min read",
    image:
      "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=1200&q=85",
    excerpt:
      "Learn how to select your strongest images and present your photographic work professionally.",
    content: `A photography portfolio is a collection of your strongest photographs that demonstrates your skills and creative style.

Start by selecting images that represent the type of photography you want to be known for.

Portfolio-building suggestions:
- Choose quality over quantity.
- Include a consistent visual style.
- Organize images into categories.
- Show a variety of compositions.
- Include your strongest work first.
- Add a short photographer introduction.
- Provide contact information.
- Update the portfolio regularly.

You can create separate collections for weddings, portraits, events, landscapes, and commercial photography.

A professional portfolio should make it easy for visitors to understand your work and contact you.`,
  },
];

function Blog() {
  const [activeCategory, setActiveCategory] = useState("All Articles");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBlog, setSelectedBlog] = useState(null);

  const featuredBlog = blogs.find((blog) => blog.featured);

  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      const matchesCategory = activeCategory === "All Articles" || blog.category === activeCategory;

      const query = searchQuery.trim().toLowerCase();

      const matchesSearch =
        !query ||
        blog.title.toLowerCase().includes(query) ||
        blog.excerpt.toLowerCase().includes(query) ||
        blog.category.toLowerCase().includes(query) ||
        blog.author.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const articlesToShow = filteredBlogs.filter(
    (blog) => blog.id !== featuredBlog.id || activeCategory !== "All Articles" || searchQuery
  );

  return (
    <div className="min-h-screen bg-[#111111] text-white">
      {/* HERO */}
      <section className="relative flex min-h-[440px] items-center overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=2000&q=90"
          alt="Photography workspace"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/30" />

        <div className="relative mx-auto w-full max-w-7xl px-6 py-24">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.35em] text-amber-400">
            LensStudio Journal
          </p>

          <h1 className="max-w-3xl text-5xl font-bold leading-tight md:text-7xl">
            Stories Behind Every Frame.
            <span className="block text-amber-400"></span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-gray-300 md:text-lg">
            Photography inspiration, camera knowledge, creative techniques, and professional tips to
            help you see the world differently.
          </p>

          <a
            href="#articles"
            className="mt-8 inline-flex rounded-full bg-amber-400 px-8 py-4 font-bold text-black transition hover:bg-amber-300"
          >
            Explore Articles
          </a>
        </div>
      </section>

      {/* FEATURED ARTICLE */}
      {activeCategory === "All Articles" && !searchQuery && (
        <section className="mx-auto max-w-7xl px-6 pb-20">
          <div className="mb-8 flex items-center gap-3">
            <span className="h-8 w-1 rounded-full bg-amber-400" />
            <h2 className="text-2xl font-bold">Featured Article</h2>
          </div>

          <div className="grid overflow-hidden rounded-3xl border border-white/10 bg-[#1b1b1b] md:grid-cols-2">
            <button
              type="button"
              onClick={() => setSelectedBlog(featuredBlog)}
              className="group relative min-h-[300px] overflow-hidden text-left md:min-h-[450px]"
              aria-label={`Read ${featuredBlog.title}`}
            >
              <img
                src={featuredBlog.image}
                alt={featuredBlog.title}
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
            </button>

            <div className="flex flex-col justify-center p-8 md:p-12">
              <span className="w-fit rounded-full bg-amber-400/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                {featuredBlog.category}
              </span>

              <h3 className="mt-6 text-3xl font-bold leading-tight md:text-4xl">
                {featuredBlog.title}
              </h3>

              <p className="mt-5 leading-8 text-gray-400">{featuredBlog.excerpt}</p>

              <div className="mt-6 text-sm text-gray-500">
                {featuredBlog.author} · {featuredBlog.date}
              </div>

              <button
                type="button"
                onClick={() => setSelectedBlog(featuredBlog)}
                className="mt-8 w-fit font-bold text-amber-400 transition hover:translate-x-2"
              >
                Read Full Article →
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ARTICLES */}
      <section id="articles" className="mx-auto max-w-7xl scroll-mt-24 px-6 pb-24">
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.3em] text-amber-400">
              Discover More
            </p>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">Latest Articles</h2>
          </div>

          {/* SEARCH */}
          <div className="relative w-full lg:max-w-sm">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-gray-500">
              ⌕
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search photography articles..."
              className="w-full rounded-full border border-white/10 bg-[#1b1b1b] py-4 pl-12 pr-5 text-white outline-none transition placeholder:text-gray-500 focus:border-amber-400"
            />
          </div>
        </div>

        {/* CATEGORY FILTER */}
        <div className="mb-10 flex flex-wrap gap-3">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`rounded-full border px-5 py-3 text-sm font-semibold transition ${
                activeCategory === category
                  ? "border-amber-400 bg-amber-400 text-black"
                  : "border-white/10 text-gray-400 hover:border-amber-400 hover:text-amber-400"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mb-8 text-sm text-gray-400">
          Showing <span className="font-bold text-white">{articlesToShow.length}</span> articles
        </div>

        {/* BLOG GRID */}
        {articlesToShow.length > 0 ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {articlesToShow.map((blog) => (
              <article
                key={blog.id}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-[#1b1b1b] transition duration-300 hover:-translate-y-2 hover:border-amber-400/50"
              >
                <button
                  type="button"
                  onClick={() => setSelectedBlog(blog)}
                  className="relative block h-64 w-full overflow-hidden text-left"
                  aria-label={`Read ${blog.title}`}
                >
                  <img
                    src={blog.image}
                    alt={blog.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />

                  <span className="absolute left-5 top-5 rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-black">
                    {blog.category}
                  </span>

                  <span className="absolute bottom-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl text-black opacity-0 transition group-hover:opacity-100">
                    ↗
                  </span>
                </button>

                <div className="p-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                    <span>{blog.date}</span>
                    <span>·</span>
                    <span>{blog.readTime}</span>
                  </div>

                  <h3 className="mt-4 text-xl font-bold leading-snug transition group-hover:text-amber-400">
                    {blog.title}
                  </h3>

                  <p className="mt-3 line-clamp-3 text-sm leading-7 text-gray-400">
                    {blog.excerpt}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                    <span className="text-xs text-gray-500">By {blog.author}</span>

                    <button
                      type="button"
                      onClick={() => setSelectedBlog(blog)}
                      className="font-semibold text-amber-400 transition hover:translate-x-1"
                    >
                      Read More →
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#1b1b1b] px-6 py-20 text-center">
            <h3 className="text-2xl font-bold">No articles found</h3>
            <p className="mt-3 text-gray-400">
              Try another search term or choose a different category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("All Articles");
              }}
              className="mt-6 rounded-full bg-amber-400 px-6 py-3 font-bold text-black"
            >
              Clear Filters
            </button>
          </div>
        )}
      </section>

      {/* NEWSLETTER / CTA */}
      <section className="border-t border-white/10 bg-[#1b1b1b] px-6 py-24 text-center">
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-amber-400">Keep Creating</p>

        <h2 className="mx-auto mt-5 max-w-3xl text-3xl font-bold leading-tight md:text-5xl">
          Every Great Photograph Begins with Inspiration.
        </h2>

        <p className="mx-auto mt-5 max-w-xl leading-8 text-gray-400">
          Keep exploring, learning, and capturing the moments that matter. Let's create something
          unforgettable together.
        </p>

        <Link
          to="/contact"
          className="mt-8 inline-flex rounded-full bg-amber-400 px-9 py-4 font-bold text-black transition hover:bg-amber-300"
        >
          Work With Us
        </Link>
      </section>

      {/* ARTICLE READER MODAL */}
      {selectedBlog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setSelectedBlog(null)}
          role="presentation"
        >
          <div
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/10 bg-[#181818]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={selectedBlog.title}
          >
            <button
              type="button"
              onClick={() => setSelectedBlog(null)}
              aria-label="Close article"
              className="sticky right-4 top-4 z-10 float-right mr-4 mt-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/80 text-2xl text-white hover:bg-amber-400 hover:text-black"
            >
              ×
            </button>

            <img
              src={selectedBlog.image}
              alt={selectedBlog.title}
              className="max-h-[400px] w-full object-cover"
            />

            <div className="px-7 py-8 md:px-12 md:py-12">
              <span className="rounded-full bg-amber-400/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                {selectedBlog.category}
              </span>

              <h2 className="mt-6 text-3xl font-bold leading-tight md:text-4xl">
                {selectedBlog.title}
              </h2>

              <div className="mt-5 flex flex-wrap gap-3 text-sm text-gray-500">
                <span>{selectedBlog.author}</span>
                <span>·</span>
                <span>{selectedBlog.date}</span>
                <span>·</span>
                <span>{selectedBlog.readTime}</span>
              </div>

              <p className="mt-8 whitespace-pre-line text-base leading-8 text-gray-300">
                {selectedBlog.content}
              </p>

              <div className="mt-10 border-t border-white/10 pt-7">
                <p className="font-semibold text-amber-400">Enjoyed this article?</p>
                <p className="mt-2 text-sm text-gray-400">
                  Explore more photography stories and get inspired to capture your next beautiful
                  moment.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedBlog(null)}
                className="mt-7 rounded-full bg-amber-400 px-7 py-3 font-bold text-black transition hover:bg-amber-300"
              >
                Back to Articles
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Blog;
