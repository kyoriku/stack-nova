import GoogleLoginButton from './GoogleLoginButton';

// Shared shell for the log in and sign up pages
export const AuthCard = ({ title, subtitle, googleText, returnPath, children, footer, note }) => (
  <div className="max-w-sm mx-auto py-4 sm:py-8">
    <header className="mb-6 text-center">
      <h1 className="page-title">{title}</h1>
      {subtitle && <p className="page-subtitle">{subtitle}</p>}
    </header>

    <div className="card p-5 sm:p-6 space-y-5">
      <GoogleLoginButton returnPath={returnPath} text={googleText} />

      <div className="flex items-center gap-3 meta">
        <span className="h-px flex-1 bg-gray-200 dark:bg-gray-800" />
        or with email
        <span className="h-px flex-1 bg-gray-200 dark:bg-gray-800" />
      </div>

      {children}
    </div>

    <p className="mt-5 text-center text-sm text-gray-600 dark:text-gray-400">{footer}</p>
    {note && <p className="mt-3 text-center text-xs text-gray-500 dark:text-gray-400">{note}</p>}
  </div>
);
