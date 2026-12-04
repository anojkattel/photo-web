import { useEffect, useMemo, useState } from "react";
import EventsServices from "../../services/events.services";
import { INITIAL_EVENTS } from "../../UIModel/ui.events.model";
import EventPageView from "../../preview.pages/event.preview.page";

function Events() {
  const eventService = useMemo(() => EventsServices(), []);
  const [eventContent, setEventContent] = useState(INITIAL_EVENTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadEventContent = async () => {
      try {
        setLoading(true);
        const result = await eventService.getEventsContent();
        setEventContent(result);
      } catch (error) {
        console.error(error);
        setError("Unable to load event page content. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    loadEventContent();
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
  if (!eventContent) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">Events page content is not available.</p>
      </div>
    );
  }
  return <EventPageView eventContent={eventContent} preview={false} />;
}

export default Events;
