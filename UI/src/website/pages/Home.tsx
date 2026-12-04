import { useEffect, useState } from "react";
import type { HomeContent } from "../../UIModel/ui.home.model";
import HomeService from "../../services/home.service";
import HomePageView from "../../preview.pages/home.preview.page";

/* ----------------------------------------
   DEFAULT CONTENT
---------------------------------------- */

const DEFAULT_HOME_CONTENT: HomeContent = {};

/* ----------------------------------------
   PUBLIC HOME PAGE
---------------------------------------- */

function HomePage() {
  const [home, setHome] = useState<HomeContent>(DEFAULT_HOME_CONTENT);
  const [loading, setLoading] = useState(true);

  /* ----------------------------------------
     LOAD HOMEPAGE CONTENT
  ---------------------------------------- */

  useEffect(() => {
    let isMounted = true;

    const loadHomeContent = async () => {
      try {
        const homeService = HomeService();
        const result = await homeService.getHomeContent();

        if (isMounted && result) {
          setHome({
            ...DEFAULT_HOME_CONTENT,
            ...result,
          });
        }
      } catch (error) {
        console.error("Unable to load homepage content:", error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadHomeContent();

    return () => {
      isMounted = false;
    };
  }, []);

  /* ----------------------------------------
     LOADING
  ---------------------------------------- */

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111111]">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-amber-400/20 border-t-amber-400" />
          <p className="mt-4 text-sm text-gray-400">Loading homepage...</p>
        </div>
      </div>
    );
  }
  return <HomePageView home={home} />;
}

export default HomePage;
