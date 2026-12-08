const Footer = () => {
  return (
    <footer className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm
                     border-t border-gray-200/60 dark:border-gray-700/60 
                     mt-auto shadow-sm dark:shadow-md dark:shadow-black/10
                     overflow-hidden">
      
      
      <div className="relative z-10 container mx-auto px-4 py-6">
        <div className="flex flex-col items-center">
          <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">
            © {new Date().getFullYear()}{' '}
            <span className="font-bold text-gray-900 dark:text-white">
              StackNova
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;