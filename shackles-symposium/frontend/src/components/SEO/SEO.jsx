import { Helmet } from 'react-helmet-async';
import PropTypes from 'prop-types';

/**
 * SEO Component for Search Engine Optimization
 * Adds meta tags, Open Graph, Twitter Cards, and JSON-LD structured data
 */
const SEO = ({
  title = 'Shackles - Technical & Management Fest | ACGCET',
  description = 'Shackles is an international techno-management festival organized by Alagappa Chettiar Government College of Engineering & Technology, Karaikudi. Join us for technical events, workshops, competitions, and more.',
  keywords = 'shackles, technical fest, management fest, ACGCET, Karaikudi, Tamil Nadu, college events, workshops, competitions, hackathon, techno-management, engineering fest',
  author = 'Shackles Team - ACGCET',
  url = 'https://www.shackles.online',
  image = 'https://www.shackles.online/og-image.jpg',
  type = 'website',
  twitterCard = 'summary_large_image',
  structuredData = null,
  canonical = null
}) => {
  const siteUrl = url || window.location.href;
  const canonicalUrl = canonical || siteUrl;

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{title}</title>
      <meta name="title" content={title} />
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content={author} />
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={siteUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:alt" content={title} />
      <meta property="og:site_name" content="Shackles - ACGCET" />
      <meta property="og:locale" content="en_IN" />

      {/* Twitter Card */}
      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:url" content={siteUrl} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={title} />

      {/* Additional Meta Tags */}
      <meta name="robots" content="index, follow" />
      <meta name="googlebot" content="index, follow" />
      <meta name="language" content="English" />
      <meta name="geo.region" content="IN-TN" />
      <meta name="geo.placename" content="Karaikudi" />
      <meta name="geo.position" content="10.0657;78.7684" />
      <meta name="ICBM" content="10.0657, 78.7684" />

      {/* JSON-LD Structured Data */}
      {structuredData && (
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      )}
    </Helmet>
  );
};

SEO.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
  keywords: PropTypes.string,
  author: PropTypes.string,
  url: PropTypes.string,
  image: PropTypes.string,
  type: PropTypes.string,
  twitterCard: PropTypes.string,
  structuredData: PropTypes.object,
  canonical: PropTypes.string
};

export default SEO;
