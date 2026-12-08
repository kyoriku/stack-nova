const Footer = () => (
  <footer className="mt-auto border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
    <div className="mx-auto max-w-[50rem] px-4 py-6 text-center text-sm text-gray-500 dark:text-gray-400">
      © {new Date().getFullYear()}{' '}
      <span className="font-semibold text-gray-700 dark:text-gray-300">StackNova</span>
    </div>
  </footer>
);

export default Footer;
