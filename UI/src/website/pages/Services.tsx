import { useEffect, useMemo, useState } from "react";
import ServicesServices from "../../services/services.services";
import { type ServicesContent } from "../../UIModel/ui.services.model";
import ServicePageView from "../../preview.pages/services.preview.page";

function Services() {
  const serviceServices = useMemo(() => ServicesServices(), []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [serviceContent, setServiceContent] = useState<ServicesContent | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchServiceContent = async () => {
      try {
        setLoading(true);
        setError("");
        const result = await serviceServices.GetServiceContentForWebpage();
        setServiceContent(result);
      } catch (error) {
        console.error(error);
        setError("Unable to load service page content. Please try again.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchServiceContent();
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
          <p className="mt-4 text-gray-500">Loading service page...</p>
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
  if (!serviceContent) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">Service page content is not available.</p>
      </div>
    );
  }
  return <ServicePageView content={serviceContent} />;
}

export default Services;
