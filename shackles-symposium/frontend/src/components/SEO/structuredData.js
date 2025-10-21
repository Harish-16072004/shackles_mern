/**
 * Structured Data (Schema.org JSON-LD) for SEO
 * Helps Google understand your content and appear in rich search results
 * 
 * MOST IMPORTANT FOR KNOWLEDGE PANEL: getEventSchema()
 */

/**
 * Event Schema for SHACKLES 2025
 * THIS IS THE MOST IMPORTANT SCHEMA FOR GETTING A KNOWLEDGE PANEL
 * Add this to your homepage for maximum visibility
 */
export const getEventSchema = () => ({
  "@context": "https://schema.org",
  "@type": "Event",
  "name": "SHACKLES 2025",
  "alternateName": "Shackles 25-26",
  "description": "SHACKLES is an international techno-management festival hosted by the Department of Mechanical Engineering at Alagappa Chettiar Government College of Engineering and Technology (ACGCET), Karaikudi. Join us for technical events, workshops, competitions, and more.",
  "startDate": "2025-10-23T09:00:00+05:30",
  "endDate": "2025-10-24T18:00:00+05:30",
  "eventStatus": "https://schema.org/EventScheduled",
  "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
  "location": {
    "@type": "Place",
    "name": "Alagappa Chettiar Government College of Engineering and Technology (ACGCET)",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "College Road",
      "addressLocality": "Karaikudi",
      "postalCode": "630003",
      "addressRegion": "Tamil Nadu",
      "addressCountry": "IN"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": "10.0657",
      "longitude": "78.7684"
    }
  },
  "image": [
    "https://www.shackles.online/og-image.jpg",
    "https://www.shackles.online/logo.png"
  ],
  "organizer": {
    "@type": "Organization",
    "name": "Department of Mechanical Engineering, ACGCET",
    "url": "https://www.shackles.online",
    "logo": "https://www.shackles.online/logo.png",
    "sameAs": [
      "https://www.facebook.com/shacklesacgcet",
      "https://www.instagram.com/shackles.acgcet",
      "https://twitter.com/shackles_acgcet",
      "https://www.linkedin.com/company/shackles-acgcet"
    ]
  },
  "offers": [
    {
      "@type": "Offer",
      "name": "General Registration",
      "url": "https://www.shackles.online/register",
      "price": "0",
      "priceCurrency": "INR",
      "availability": "https://schema.org/InStock",
      "validFrom": "2025-09-01T00:00:00+05:30"
    },
    {
      "@type": "Offer",
      "name": "Workshop Registration",
      "url": "https://www.shackles.online/workshops",
      "price": "100",
      "priceCurrency": "INR",
      "availability": "https://schema.org/InStock",
      "validFrom": "2025-09-01T00:00:00+05:30"
    }
  ],
  "performer": {
    "@type": "PerformingGroup",
    "name": "SHACKLES Organizing Team"
  }
});

/**
 * Organization Schema for ACGCET
 * Establishes authority and credibility
 */
export const getOrganizationSchema = () => ({
  "@context": "https://schema.org",
  "@type": "CollegeOrUniversity",
  "name": "Alagappa Chettiar Government College of Engineering and Technology",
  "alternateName": "ACGCET",
  "url": "https://www.shackles.online",
  "logo": "https://www.shackles.online/logo.png",
  "description": "ACGCET is a premier government engineering college in Karaikudi, Tamil Nadu, hosting the annual SHACKLES techno-management festival.",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "College Road",
    "addressLocality": "Karaikudi",
    "postalCode": "630003",
    "addressRegion": "Tamil Nadu",
    "addressCountry": "IN"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": "10.0657",
    "longitude": "78.7684"
  },
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "Event Information",
    "email": "contact@shackles.online"
  },
  "sameAs": [
    "https://www.facebook.com/shacklesacgcet",
    "https://www.instagram.com/shackles.acgcet",
    "https://twitter.com/shackles_acgcet",
    "https://www.linkedin.com/company/shackles-acgcet"
  ]
});

/**
 * Website Schema
 * Helps Google understand your site structure
 */
export const getWebsiteSchema = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "SHACKLES - Technical & Management Fest",
  "alternateName": "Shackles ACGCET",
  "url": "https://www.shackles.online",
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "https://www.shackles.online/search?q={search_term_string}"
    },
    "query-input": "required name=search_term_string"
  }
});

/**
 * BreadcrumbList Schema
 * Shows navigation hierarchy in search results
 */
export const getBreadcrumbSchema = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": items.map((item, index) => ({
    "@type": "ListItem",
    "position": index + 1,
    "name": item.name,
    "item": item.url
  }))
});

/**
 * Individual Event Schema (for event detail pages)
 * Use this for specific events like "Code Hunt", "Hackathon", etc.
 */
export const getIndividualEventSchema = (event) => ({
  "@context": "https://schema.org",
  "@type": "Event",
  "name": event.name,
  "description": event.description,
  "startDate": event.startDate || "2025-10-23T10:00:00+05:30",
  "endDate": event.endDate || "2025-10-23T17:00:00+05:30",
  "eventStatus": "https://schema.org/EventScheduled",
  "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
  "location": {
    "@type": "Place",
    "name": "ACGCET, Karaikudi",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Karaikudi",
      "addressRegion": "Tamil Nadu",
      "addressCountry": "IN"
    }
  },
  "image": event.image || "https://www.shackles.online/og-image.jpg",
  "offers": {
    "@type": "Offer",
    "price": event.price || "0",
    "priceCurrency": "INR",
    "availability": "https://schema.org/InStock"
  },
  "organizer": {
    "@type": "Organization",
    "name": "SHACKLES - ACGCET",
    "url": "https://www.shackles.online"
  },
  "superEvent": {
    "@type": "Event",
    "name": "SHACKLES 2025",
    "url": "https://www.shackles.online"
  }
});

/**
 * Workshop Schema
 * For workshop pages
 */
export const getWorkshopSchema = (workshop) => ({
  "@context": "https://schema.org",
  "@type": "EducationEvent",
  "name": workshop.name,
  "description": workshop.description,
  "startDate": workshop.startDate || "2025-10-23T14:00:00+05:30",
  "endDate": workshop.endDate || "2025-10-23T17:00:00+05:30",
  "eventStatus": "https://schema.org/EventScheduled",
  "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
  "location": {
    "@type": "Place",
    "name": "ACGCET, Karaikudi"
  },
  "image": workshop.image || "https://www.shackles.online/og-image.jpg",
  "offers": {
    "@type": "Offer",
    "price": workshop.price || "100",
    "priceCurrency": "INR",
    "availability": "https://schema.org/InStock"
  },
  "organizer": {
    "@type": "Organization",
    "name": "SHACKLES - ACGCET",
    "url": "https://www.shackles.online"
  },
  "instructor": {
    "@type": "Person",
    "name": workshop.trainer || "Industry Expert"
  }
});

/**
 * FAQ Schema
 * For FAQ or About pages
 */
export const getFAQSchema = (faqs) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": faqs.map(faq => ({
    "@type": "Question",
    "name": faq.question,
    "acceptedAnswer": {
      "@type": "Answer",
      "text": faq.answer
    }
  }))
});

/**
 * Contact Page Schema
 */
export const getContactSchema = () => ({
  "@context": "https://schema.org",
  "@type": "ContactPage",
  "name": "Contact SHACKLES",
  "description": "Get in touch with the SHACKLES organizing team at ACGCET, Karaikudi",
  "url": "https://www.shackles.online/contact"
});

export default {
  getEventSchema,
  getOrganizationSchema,
  getWebsiteSchema,
  getBreadcrumbSchema,
  getIndividualEventSchema,
  getWorkshopSchema,
  getFAQSchema,
  getContactSchema
};
