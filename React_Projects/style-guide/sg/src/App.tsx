import React from "react";
import {
  Navigate,
  Route,
  BrowserRouter as Router,
  Routes,
} from "react-router-dom";

import DocLayout from "./components/layout/DocLayout";
import ScrollableDocs from "./components/layout/ScrollableDocs";
import PageLoadingAnimation from "./components/PageLoadingAnimation";
import { LoadingProvider, useLoading } from "./contexts/LoadingContext";
import ColorRoles from "./pages/ColorRoles";
import ColorSchemes from "./pages/ColorSchemes";
import ColorSystemOverview from "./pages/ColorSystemOverview";
import AppSwitcher from "./pages/components/AppSwitcher";
import AppWrapper from "./pages/components/AppWrapper";
import Avatars from "./pages/components/Avatars";
import Badges from "./pages/components/Badges";
import Breadcrumbs from "./pages/components/Breadcrumbs";
import ButtonGroups from "./pages/components/ButtonGroups";
import Buttons from "./pages/components/Buttons";
import Cards from "./pages/components/Cards";
import Chips from "./pages/components/Chips";
import Containers from "./pages/components/Containers";
import DataTables from "./pages/components/DataTables";
import Dialog from "./pages/components/Dialog";
import Dividers from "./pages/components/Dividers";
import Checkboxes from "./pages/components/form-controls/Checkboxes";
import DateTimePicker from "./pages/components/form-controls/DateTimePicker";
import RadioButtons from "./pages/components/form-controls/Radio";
import SelectInputs from "./pages/components/form-controls/SelectInputs";
import Switches from "./pages/components/form-controls/Switches";
import TextInputs from "./pages/components/form-controls/TextInputs";
import Lists from "./pages/components/Lists";
import Menus from "./pages/components/Menus";
import ProgressIndicators from "./pages/components/ProgressIndicators";
import Search from "./pages/components/Search";
import Steppers from "./pages/components/Steppers";
import Tabs from "./pages/components/Tabs";
import TreeView from "./pages/components/TreeView";
import CustomColors from "./pages/CustomColors";
import DynamicColor from "./pages/customization/DynamicColor";
import Theming from "./pages/customization/Theming";
import Variables from "./pages/customization/Variables";
import AccessibilityGuidelines from "./pages/development/Accessibility";
import BestPractices from "./pages/development/BestPractices";
import PerformanceGuidelines from "./pages/development/Performance";
import Dashboard from "./pages/examples/Dashboard";
import Installation from "./pages/getting-started/Installation";
import Introduction from "./pages/getting-started/Introduction";
import QuickStart from "./pages/getting-started/QuickStart";
import Layout from "./pages/Layout";
import DataDisplay from "./pages/patterns/DataDisplay";
import Feedback from "./pages/patterns/Feedback";
import Forms from "./pages/patterns/Forms";
import NavigationPattern from "./pages/patterns/Navigation";
import NotificationPatterns from "./pages/patterns/NotificationPatterns";
import Overlays from "./pages/patterns/Overlays";
import Icons from "./pages/styles/Icons";
import LogoUsage from "./pages/styles/LogoUsage";
import Typography from "./pages/Typography";
import { ThemeProvider } from "./theme";
import ComponentPreview from "./pages/components/ComponentPreview";
import Toaster from "./pages/components/Toaster";
import Changelog from "./pages/Changelog";
import { CodeGeneratorPage } from "./pages/code-generator";

// App Routes Component
const AppRoutes: React.FC = () => {
  const { isLoading, progress, message, showProgress } = useLoading();
  const [currentPath, setCurrentPath] = React.useState("");

  React.useEffect(() => {
    setCurrentPath(window.location.pathname);
  }, []);

  // Don't show loading animation on introduction page
  const shouldShowLoading =
    currentPath !== "/docs/getting-started/introduction";

  return (
    <>
      {shouldShowLoading && (
        <PageLoadingAnimation
          isLoading={isLoading}
          progress={progress}
          message={message}
          showProgress={showProgress}
        />
      )}
      <Router>
        <Routes>
          <Route
            path="/*"
            element={
              <DocLayout>
                <ScrollableDocs>
                  <Routes>
                    <Route
                      path="/docs/getting-started/introduction"
                      element={<Introduction />}
                    />
                    <Route
                      path="/docs/getting-started/installation"
                      element={<Installation />}
                    />
                    <Route
                      path="/docs/getting-started/quick-start"
                      element={<QuickStart />}
                    />
                    <Route
                      path="/docs/styles/color-system"
                      element={<ColorSystemOverview />}
                    />
                    <Route
                      path="/docs/styles/color-roles"
                      element={<ColorRoles />}
                    />
                    <Route
                      path="/docs/styles/color-schemes"
                      element={<ColorSchemes />}
                    />
                    <Route
                      path="/docs/styles/custom-colors"
                      element={<CustomColors />}
                    />
                    <Route
                      path="/docs/styles/typography"
                      element={<Typography />}
                    />
                    <Route path="/docs/styles/icons" element={<Icons />} />
                    <Route path="/docs/styles/layout" element={<Layout />} />
                    <Route
                      path="/docs/styles/logo-usage"
                      element={<LogoUsage />}
                    />
                    <Route
                      path="/docs/components/buttons"
                      element={<Buttons />}
                    />
                    <Route
                      path="/docs/components/button-groups"
                      element={<ButtonGroups />}
                    />
                    <Route path="/docs/components/cards" element={<Cards />} />
                    <Route path="/docs/components/chips" element={<Chips />} />
                    <Route
                      path="/docs/components/dialog"
                      element={<Dialog />}
                    />
                    <Route
                      path="/docs/components/data-tables"
                      element={<DataTables />}
                    />
                    <Route
                      path="/docs/components/tree-view"
                      element={<TreeView />}
                    />
                    <Route
                      path="/docs/components/app-wrapper"
                      element={<AppWrapper />}
                    />
                    <Route
                      path="/docs/components/app-switcher"
                      element={<AppSwitcher />}
                    />
                    <Route
                      path="/docs/components/search"
                      element={<Search />}
                    />
                    <Route
                      path="/docs/components/avatars"
                      element={<Avatars />}
                    />
                    <Route
                      path="/docs/components/badges"
                      element={<Badges />}
                    />
                    <Route
                      path="/docs/components/progress-indicators"
                      element={<ProgressIndicators />}
                    />
                    <Route
                      path="/docs/components/form-controls/text-inputs"
                      element={<TextInputs />}
                    />
                    <Route
                      path="/docs/components/form-controls/checkboxes"
                      element={<Checkboxes />}
                    />
                    <Route
                      path="/docs/components/form-controls/radio-buttons"
                      element={<RadioButtons />}
                    />
                    <Route
                      path="/docs/components/form-controls/switches"
                      element={<Switches />}
                    />
                    <Route
                      path="/docs/components/form-controls/select-inputs"
                      element={<SelectInputs />}
                    />
                    <Route
                      path="/docs/components/form-controls/date-time-picker"
                      element={<DateTimePicker />}
                    />
                    <Route path="/docs/components/lists" element={<Lists />} />
                    <Route path="/docs/components/menus" element={<Menus />} />
                    <Route path="/docs/components/tabs" element={<Tabs />} />
                    <Route
                      path="/docs/components/steppers"
                      element={<Steppers />}
                    />
                    <Route
                      path="/docs/components/breadcrumbs"
                      element={<Breadcrumbs />}
                    />
                    <Route
                      path="/docs/components/containers"
                      element={<Containers />}
                    />
                    <Route
                      path="/docs/components/dividers"
                      element={<Dividers />}
                    />
                    <Route
                      path="/docs/examples/dashboard"
                      element={<Dashboard />}
                    />
                    <Route
                      path="/docs/patterns/navigation"
                      element={<NavigationPattern />}
                    />
                    <Route
                      path="/docs/patterns/data-display"
                      element={<DataDisplay />}
                    />
                    <Route
                      path="/docs/patterns/feedback"
                      element={<Feedback />}
                    />
                    <Route path="/docs/patterns/forms" element={<Forms />} />
                    <Route
                      path="/docs/patterns/overlays"
                      element={<Overlays />}
                    />
                    <Route
                      path="/docs/patterns/notifications"
                      element={<NotificationPatterns />}
                    />
                    <Route
                      path="/docs/customization/theming"
                      element={<Theming />}
                    />
                    <Route
                      path="/docs/customization/variables"
                      element={<Variables />}
                    />
                    <Route
                      path="/docs/customization/dynamic-color"
                      element={<DynamicColor />}
                    />
                    <Route
                      path="/docs/development/best-practices"
                      element={<BestPractices />}
                    />
                    <Route
                      path="/docs/development/accessibility"
                      element={<AccessibilityGuidelines />}
                    />
                    <Route
                      path="/docs/development/performance"
                      element={<PerformanceGuidelines />}
                    />
                    <Route
                      path="/docs/components/component-preview"
                      element={<ComponentPreview />}
                    />
                    <Route
                      path="/docs/components/toaster"
                      element={<Toaster/>}
                    />
                    <Route
                      path="/docs/changelog"
                      element={<Changelog />}
                    />
                    <Route
                      path="/docs/code-generator"
                      element={<CodeGeneratorPage />}
                    />
                    <Route
                      path="*"
                      element={
                        <Navigate
                          to="/docs/getting-started/introduction"
                          replace
                        />
                      }
                    />
                  </Routes>
                </ScrollableDocs>
              </DocLayout>
            }
          />
        </Routes>
      </Router>
    </>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LoadingProvider>
        <AppRoutes />
      </LoadingProvider>
    </ThemeProvider>
  );
};

export default App;
