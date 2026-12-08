const LoadingSpinner = ({ text = "Loading..." }) => (
  <div className="flex flex-col items-center justify-center min-h-[400px] text-blue-600 dark:text-blue-400" role="status">
    <span className="spinner h-8 w-8 border-[3px] motion-reduce:animate-[spin_1.5s_linear_infinite]" aria-hidden="true" />
    <p className="mt-4 meta">{text}</p>
  </div>
);

export default LoadingSpinner;
