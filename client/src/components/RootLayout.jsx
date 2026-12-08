import { useMemo, useRef, useEffect, Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from "../context/AuthContext";
import { ThemeProvider } from "../context/ThemeContext";
import { QueryClient, QueryClientProvider, QueryCache, MutationCache } from "@tanstack/react-query";
import Header from "./Header";
import Footer from "./Footer";
import ScrollToTop from './ScrollToTop';
import LoadingSpinner from './LoadingSpinner';

// QueryClient with auth integration
const QueryClientWithAuth = ({ children }) => {
  const { handleSessionExpired } = useAuth();
  const handleSessionExpiredRef = useRef(handleSessionExpired);

  // Keep ref up to date without causing re-renders
  useEffect(() => {
    handleSessionExpiredRef.current = handleSessionExpired;
  }, [handleSessionExpired]);

  // Create QueryClient once with stable callbacks using refs
  const queryClient = useMemo(() => {
    return new QueryClient({
      queryCache: new QueryCache({
        onError: (error) => {
          if (error?.status === 401 || error?.response?.status === 401) {
            handleSessionExpiredRef.current(error?.message || 'Your session has expired.');
          }
        },
      }),
      mutationCache: new MutationCache({
        onError: (error) => {
          if (error?.status === 401 || error?.response?.status === 401) {
            handleSessionExpiredRef.current(error?.message || 'Your session has expired.');
          }
        },
      }),
      defaultOptions: {
        queries: {
          refetchOnWindowFocus: false,
          retry: (failureCount, error) => {
            if (error?.status === 401 || error?.response?.status === 401) {
              return false;
            }
            return failureCount < 3;
          },
          structuralSharing: false,
        },
      },
    });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

export const RootLayout = () => {
  return (
    <AuthProvider>
      <ThemeProvider>
        <QueryClientWithAuth>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow w-full mx-auto max-w-[50rem] px-4 py-8">
              <Suspense fallback={<LoadingSpinner />}>
                <Outlet />
              </Suspense>
            </main>
            <Footer />
          </div>
        </QueryClientWithAuth>
      </ThemeProvider>
    </AuthProvider>
  );
};