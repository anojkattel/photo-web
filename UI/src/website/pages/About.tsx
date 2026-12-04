import type { AboutContentPublic } from "../../UIModel/ui.about.model";
import { useEffect, useState } from "react";
import ManageAboutServices from "../../services/about.services";
import AboutPageView from "../../preview.pages/about.preview.page";
const aboutService = ManageAboutServices();

function About() {
  const [about, setAbout] = useState<AboutContentPublic | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchAboutContent = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await aboutService.getAboutContentForPage();
        console.log("result:", result);
        if (isMounted) {
          setAbout(result);
        }
      } catch (error) {
        console.error(error);
        if (isMounted) {
          setError("Unable to load About page content. Please try again later.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    fetchAboutContent();
    return () => {
      isMounted = false;
    };
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
          <p className="mt-4 text-gray-500">Loading About page...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-6">
        <div className="text-center">
          <p className="text-lg font-semibold text-red-600">{error}</p>
        </div>
      </div>
    );
  }
  // Empty state
  if (!about) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">About page content is not available.</p>
      </div>
    );
  }

  return <AboutPageView about={about} />;
}

export default About;
