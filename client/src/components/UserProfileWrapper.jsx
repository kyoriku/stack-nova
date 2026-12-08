import { ErrorBoundary } from './ErrorBoundary';
import { lazy } from 'react';

const UserProfile = lazy(() => import('../pages/UserProfile'));

const UserProfileWrapper = () => {
  // We're handling all loading and error states in the UserProfile component
  return (
    <ErrorBoundary>
      <UserProfile />
    </ErrorBoundary>
  );
};

export default UserProfileWrapper;