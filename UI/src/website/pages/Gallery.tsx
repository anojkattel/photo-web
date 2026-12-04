import { useEffect, useMemo, useState } from "react";
import { type GalleryContent } from "../../UIModel/ui.gallery.model";
import GalleryServices from "../../services/gallery.services";
import GalleryPageView from "../../preview.pages/gallery.preview.page";

function Gallery() {
  const galleryServices = useMemo(() => GalleryServices(), []);

  const [gallery, setGallery] = useState<GalleryContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load the heading, footer, and full item list for category discovery.
  useEffect(() => {
    let isMounted = true;

    const fetchGalleryContent = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await galleryServices.getGalleryContentForWebPage();

        if (!isMounted) return;
        setGallery(result);
      } catch (err) {
        console.error("Unable to load gallery content:", err);

        if (isMounted) {
          setError("Unable to load gallery page content. Please try again.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void fetchGalleryContent();

    return () => {
      isMounted = false;
    };
  }, [galleryServices]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
          <p className="mt-4 text-gray-500">Loading gallery...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-6">
        <p className="text-center text-lg font-semibold text-red-600">{error}</p>
      </div>
    );
  }

  if (!gallery) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">Gallery page content is not available.</p>
      </div>
    );
  }

  return <GalleryPageView content={gallery} />;
}

export default Gallery;
