import { SEO } from '../../components/SEO';

export const LAST_UPDATED = 'December 7, 2026';
export const CONTACT_EMAIL = 'devkyoriku@gmail.com';

export const ContactLink = () => (
  <a href={`mailto:${CONTACT_EMAIL}`} className="link">{CONTACT_EMAIL}</a>
);

// Shared shell for the privacy and terms pages
export const LegalPage = ({ title, description, path, children }) => (
  <>
    <SEO title={title} description={description} canonicalPath={path} />

    <article className="max-w-3xl mx-auto">
      <header className="mb-8">
        <h1 className="page-title">{title}</h1>
        <p className="page-subtitle text-sm">Last updated {LAST_UPDATED}</p>
      </header>

      <div className="space-y-4 leading-relaxed text-gray-700 dark:text-gray-300
        [&_h2]:pt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-gray-900 dark:[&_h2]:text-white
        [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5
        [&_strong]:font-semibold [&_strong]:text-gray-900 dark:[&_strong]:text-white
        [&_code]:rounded [&_code]:bg-gray-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-sm dark:[&_code]:bg-gray-800">
        {children}
      </div>
    </article>
  </>
);
