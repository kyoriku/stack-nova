import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="mt-auto border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
    <div className="mx-auto flex max-w-[50rem] flex-col items-center gap-2 px-4 py-6 text-sm text-gray-500 sm:flex-row sm:justify-between dark:text-gray-400">
      <p>
        © {new Date().getFullYear()}{' '}
        <span className="font-semibold text-gray-700 dark:text-gray-300">StackNova</span>
      </p>
      <nav aria-label="Legal" className="flex gap-4">
        <Link to="/privacy" className="transition-colors hover:text-gray-900 dark:hover:text-white">Privacy</Link>
        <Link to="/terms" className="transition-colors hover:text-gray-900 dark:hover:text-white">Terms</Link>
      </nav>
    </div>
  </footer>
);

export default Footer;
