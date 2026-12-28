import { useEffect } from 'react';

export function SEO({ title, description, structuredData }) {
  useEffect(() => {
    document.title = title ? `${title} | LINOURA` : 'LINOURA — Luxury Furniture, Lighting & Home Decor UAE';
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    if (description) meta.content = description;

    const existingLd = document.getElementById('sln-structured-data');
    if (existingLd) existingLd.remove();
    if (structuredData) {
      const script = document.createElement('script');
      script.id = 'sln-structured-data';
      script.type = 'application/ld+json';
      script.text = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }
  }, [title, description, structuredData]);

  return null;
}
