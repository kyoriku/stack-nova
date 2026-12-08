import { lazy } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { RootLayout } from "./components/RootLayout";
import { ErrorBoundary } from "./components/ErrorBoundary";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";
import Posts from "./pages/Posts";
import Login from "./pages/Login";
import Signup from "./pages/SignUp";
import NotFound from "./pages/NotFound";
import DashboardWrapper from "./components/DashboardWrapper";
import UserProfileWrapper from "./components/UserProfileWrapper";

// Routes that render markdown pull in the Prism editor, so load them on demand
const PostDetails = lazy(() => import("./pages/PostDetails"));
const NewPost = lazy(() => import("./pages/NewPost"));
const EditPost = lazy(() => import("./pages/EditPost"));
const Privacy = lazy(() => import("./pages/Legal/Privacy"));
const Terms = lazy(() => import("./pages/Legal/Terms"));

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <NotFound />,
    children: [
      { index: true, element: <ErrorBoundary><Posts /></ErrorBoundary> },
      { path: "post/:slug", element: <ErrorBoundary><PostDetails /></ErrorBoundary> },
      {
        path: "user/:username",
        element: <UserProfileWrapper />
      },
      { path: "privacy", element: <Privacy /> },
      { path: "terms", element: <Terms /> },
      {
        element: <GuestRoute />,
        children: [
          { path: "login", element: <Login /> },
          { path: "signup", element: <Signup /> },
        ],
      },

      // Protected routes group
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "dashboard",
            element: <DashboardWrapper />
          },
          { path: "new-post", element: <ErrorBoundary><NewPost /></ErrorBoundary> },
          { path: "edit-post/:slug", element: <ErrorBoundary><EditPost /></ErrorBoundary> },
        ],
      },
      { path: "*", element: <NotFound /> }
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;