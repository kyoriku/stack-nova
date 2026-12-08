import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SEO } from '../../components/SEO';

function NotFound({
  code = "404",
  title = "Page not found",
  message,
  linkText = "Back to posts",
  linkTo = "/"
}) {
  const seoTitle = code === "404" ? "Page not found - 404" : `${title} - ${code}`;

  const seoDescription = message ||
    "The page you're looking for doesn't exist or has been moved. Please navigate back to the home page.";

  return (
    <>
      <SEO
        title={seoTitle}
        description={seoDescription}
        noIndex={true}
      />

      <div className="flex items-center justify-center min-h-[calc(100vh-16rem)] px-4 py-12">
        <div className="max-w-lg w-full text-center">
          <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 mb-2">{code}</p>
          <h1 className="page-title mb-3">{title}</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
            {message || "The page you're looking for doesn't exist or has moved."}
          </p>
          <Link to={linkTo} className="btn btn-primary">
            <ArrowLeft size={16} aria-hidden="true" />
            {linkText}
          </Link>
        </div>
      </div>
    </>
  );
}

export default NotFound;
