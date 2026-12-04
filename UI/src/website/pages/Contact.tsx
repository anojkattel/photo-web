import { useEffect, useMemo, useState } from "react";
import ContactView from "../../preview.pages/contact.preview.page";
import type { ContactContent } from "../../UIModel/ui.contact.model";
import ContactServices from "../../services/contact.services";

function Contact() {
  const contactService = useMemo(() => ContactServices(), []);
  const [contact, setContact] = useState<ContactContent>();
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>();

  useEffect(() => {
    let isMounted = true;
    const fetchServiceContent = async () => {
      try {
        setLoading(true);
        setError("");
        const result = await contactService.getContactContent();
        setContact(result);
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
          <p className="mt-4 text-gray-500">Loading contact page...</p>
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
  if (!contact) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">Contact page content is not available.</p>
      </div>
    );
  }

  return <ContactView content={contact} />;
}

export default Contact;
