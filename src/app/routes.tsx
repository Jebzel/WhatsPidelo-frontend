import { createBrowserRouter, Navigate } from "react-router";
import { ProtectedRoute } from "./components/protected-route";
import { AccountLayout } from "./components/account-layout";
import { AccountProvider } from "./context/account-context";
import MerchantLogin from "./pages/auth/login";
import AccountSelectPage from "./pages/account/select";
import AccountHomePage from "./pages/account/home";
import AccountStoresPage from "./pages/account/stores/list";
import AccountTeamPage from "./pages/account/team/list";
import AccountSubscriptionsPage from "./pages/account/subscriptions/list";
import AccountBillingPage from "./pages/account/billing/list";
import AccountSettingsPage from "./pages/account/settings/index";
import RouteErrorPage from "./pages/route-error-page";

export const router = createBrowserRouter([
  {
    path: "/",
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <Navigate to="/login" replace /> },
      { path: "login", element: <MerchantLogin /> },
      {
        path: "account/select",
        element: (
          <ProtectedRoute>
            <AccountSelectPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "account/:accountId",
        element: (
          <ProtectedRoute>
            <AccountProvider />
          </ProtectedRoute>
        ),
        children: [
          {
            element: <AccountLayout />,
            children: [
              { index: true, element: <AccountHomePage /> },
              { path: "stores", element: <AccountStoresPage /> },
              { path: "team", element: <AccountTeamPage /> },
              { path: "subscriptions", element: <AccountSubscriptionsPage /> },
              { path: "billing", element: <AccountBillingPage /> },
              { path: "settings", element: <AccountSettingsPage /> },
            ],
          },
        ],
      },
      { path: "*", element: <Navigate to="/login" replace /> },
    ],
  },
]);
