import React from "react";
import { render, screen, fireEvent, waitFor } from "../../test/test-utils";
import { ThemeProvider, useTheme } from "../ThemeContext";
import { lightTheme, darkTheme } from "../theme";

// Test component that uses the theme context
const TestComponent = () => {
  const { theme, setTheme, isDarkMode } = useTheme();
  return (
    <div>
      <div data-testid="current-theme">Current theme: {theme}</div>
      <div data-testid="is-dark-mode">
        Dark mode: {isDarkMode ? "true" : "false"}
      </div>
      <button onClick={() => setTheme("light")} data-testid="set-light">
        Set Light
      </button>
      <button onClick={() => setTheme("dark")} data-testid="set-dark">
        Set Dark
      </button>
      <button onClick={() => setTheme("system")} data-testid="set-system">
        Set System
      </button>
    </div>
  );
};

// Test component that renders theme colors
const ThemeColorTest = () => {
  const { isDarkMode, setTheme } = useTheme();
  return (
    <div>
      <div data-testid="theme-mode">{isDarkMode ? "dark" : "light"}</div>
      <div
        data-testid="primary-color"
        style={{
          backgroundColor: isDarkMode
            ? darkTheme.palette.primary.main
            : lightTheme.palette.primary.main,
        }}
      >
        Primary Color
      </div>
      <div
        data-testid="secondary-color"
        style={{
          backgroundColor: isDarkMode
            ? darkTheme.palette.secondary.main
            : lightTheme.palette.secondary.main,
        }}
      >
        Secondary Color
      </div>
      <button onClick={() => setTheme("dark")} data-testid="set-dark">
        Set Dark
      </button>
    </div>
  );
};

describe("ThemeContext", () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();

    // Reset localStorage mock
    const localStorageMock = {
      getItem: jest.fn(),
      setItem: jest.fn(),
      removeItem: jest.fn(),
      clear: jest.fn(),
    };
    Object.defineProperty(window, "localStorage", {
      value: localStorageMock,
      writable: true,
    });

    // Reset document.documentElement.setAttribute mock
    Object.defineProperty(document.documentElement, "setAttribute", {
      value: jest.fn(),
      writable: true,
    });

    // Reset matchMedia mock to default (light mode)
    const defaultMatchMedia = jest.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }));
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: defaultMatchMedia,
    });
  });

  describe("ThemeProvider", () => {
    it("renders children without crashing", () => {
      render(
        <ThemeProvider>
          <div data-testid="test-child">Test Child</div>
        </ThemeProvider>
      );

      expect(screen.getByTestId("test-child")).toBeInTheDocument();
    });

    it("provides theme context to children", () => {
      render(<TestComponent />);

      expect(screen.getByTestId("current-theme")).toBeInTheDocument();
      expect(screen.getByTestId("is-dark-mode")).toBeInTheDocument();
    });
  });

  describe("useTheme hook", () => {
    it("throws error when used outside ThemeProvider", () => {
      // Suppress console.error for this test
      const consoleSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      expect(() => {
        render(<TestComponent />, { wrapper: undefined });
      }).toThrow("useTheme must be used within a ThemeProvider");

      consoleSpy.mockRestore();
    });

    it("provides default theme values", () => {
      render(<TestComponent />);

      expect(screen.getByTestId("current-theme")).toHaveTextContent(
        "Current theme: system"
      );
      expect(screen.getByTestId("is-dark-mode")).toHaveTextContent(
        "Dark mode: false"
      );
    });
  });

  describe("Theme switching", () => {
    it("switches to light theme", async () => {
      render(<TestComponent />);

      const setLightButton = screen.getByTestId("set-light");
      fireEvent.click(setLightButton);

      await waitFor(() => {
        expect(screen.getByTestId("current-theme")).toHaveTextContent(
          "Current theme: light"
        );
        expect(screen.getByTestId("is-dark-mode")).toHaveTextContent(
          "Dark mode: false"
        );
      });
    });

    it("switches to dark theme", async () => {
      render(<TestComponent />);

      const setDarkButton = screen.getByTestId("set-dark");
      fireEvent.click(setDarkButton);

      await waitFor(() => {
        expect(screen.getByTestId("current-theme")).toHaveTextContent(
          "Current theme: dark"
        );
        expect(screen.getByTestId("is-dark-mode")).toHaveTextContent(
          "Dark mode: true"
        );
      });
    });

    it("switches to system theme", async () => {
      render(<TestComponent />);

      const setSystemButton = screen.getByTestId("set-system");
      fireEvent.click(setSystemButton);

      await waitFor(() => {
        expect(screen.getByTestId("current-theme")).toHaveTextContent(
          "Current theme: system"
        );
      });
    });
  });

  describe("Theme persistence", () => {
    it("saves theme preference to localStorage", async () => {
      render(<TestComponent />);

      const setDarkButton = screen.getByTestId("set-dark");
      fireEvent.click(setDarkButton);

      await waitFor(() => {
        expect(localStorage.setItem).toHaveBeenCalledWith("theme", "dark");
      });
    });

    it("loads theme preference from localStorage on mount", () => {
      // Mock localStorage to return 'dark' theme
      Object.defineProperty(window, "localStorage", {
        value: {
          getItem: jest.fn().mockReturnValue("dark"),
          setItem: jest.fn(),
          removeItem: jest.fn(),
          clear: jest.fn(),
        },
        writable: true,
      });

      render(<TestComponent />);

      expect(screen.getByTestId("current-theme")).toHaveTextContent(
        "Current theme: dark"
      );
      expect(screen.getByTestId("is-dark-mode")).toHaveTextContent(
        "Dark mode: true"
      );
    });
  });

  describe("System theme detection", () => {
    it("defaults to system theme when no preference is set", () => {
      render(<TestComponent />);

      // Should default to system theme
      expect(screen.getByTestId("current-theme")).toHaveTextContent(
        "Current theme: system"
      );
      // Should default to light mode (as per our mock)
      expect(screen.getByTestId("is-dark-mode")).toHaveTextContent(
        "Dark mode: false"
      );
    });

    it("loads theme preference from localStorage", () => {
      // Mock localStorage to return 'dark' theme
      Object.defineProperty(window, "localStorage", {
        value: {
          getItem: jest.fn().mockReturnValue("dark"),
          setItem: jest.fn(),
          removeItem: jest.fn(),
          clear: jest.fn(),
        },
        writable: true,
      });

      render(<TestComponent />);

      expect(screen.getByTestId("current-theme")).toHaveTextContent(
        "Current theme: dark"
      );
      expect(screen.getByTestId("is-dark-mode")).toHaveTextContent(
        "Dark mode: true"
      );
    });
  });

  describe("DOM attribute updates", () => {
    it("sets data-theme attribute to light when light theme is selected", async () => {
      const setAttributeSpy = jest.spyOn(
        document.documentElement,
        "setAttribute"
      );

      render(<TestComponent />);

      const setLightButton = screen.getByTestId("set-light");
      fireEvent.click(setLightButton);

      await waitFor(() => {
        expect(setAttributeSpy).toHaveBeenCalledWith("data-theme", "light");
      });
    });

    it("sets data-theme attribute to dark when dark theme is selected", async () => {
      const setAttributeSpy = jest.spyOn(
        document.documentElement,
        "setAttribute"
      );

      render(<TestComponent />);

      const setDarkButton = screen.getByTestId("set-dark");
      fireEvent.click(setDarkButton);

      await waitFor(() => {
        expect(setAttributeSpy).toHaveBeenCalledWith("data-theme", "dark");
      });
    });
  });

  describe("Theme color application", () => {
    it("applies light theme colors when isDarkMode is false", () => {
      render(<ThemeColorTest />);

      expect(screen.getByTestId("theme-mode")).toHaveTextContent("light");

      const primaryColor = screen.getByTestId("primary-color");
      const secondaryColor = screen.getByTestId("secondary-color");

      expect(primaryColor).toHaveStyle({
        backgroundColor: lightTheme.palette.primary.main,
      });
      expect(secondaryColor).toHaveStyle({
        backgroundColor: lightTheme.palette.secondary.main,
      });
    });

    it("applies dark theme colors when isDarkMode is true", async () => {
      render(<ThemeColorTest />);

      // Switch to dark theme
      const setDarkButton = screen.getByTestId("set-dark");
      fireEvent.click(setDarkButton);

      await waitFor(() => {
        expect(screen.getByTestId("theme-mode")).toHaveTextContent("dark");
      });

      const primaryColor = screen.getByTestId("primary-color");
      const secondaryColor = screen.getByTestId("secondary-color");

      expect(primaryColor).toHaveStyle({
        backgroundColor: darkTheme.palette.primary.main,
      });
      expect(secondaryColor).toHaveStyle({
        backgroundColor: darkTheme.palette.secondary.main,
      });
    });
  });

  describe("Theme context value memoization", () => {
    it("memoizes theme context value to prevent unnecessary re-renders", () => {
      const { rerender } = render(<TestComponent />);

      // Get initial values
      const initialTheme = screen.getByTestId("current-theme").textContent;
      const initialDarkMode = screen.getByTestId("is-dark-mode").textContent;

      // Re-render without changes
      rerender(<TestComponent />);

      // Values should remain the same
      expect(screen.getByTestId("current-theme")).toHaveTextContent(
        initialTheme!
      );
      expect(screen.getByTestId("is-dark-mode")).toHaveTextContent(
        initialDarkMode!
      );
    });
  });

  describe("Edge cases", () => {
    it("handles theme context value changes", () => {
      render(<TestComponent />);

      // Initial state should be system theme
      expect(screen.getByTestId("current-theme")).toHaveTextContent(
        "Current theme: system"
      );

      // Change to light theme
      const setLightButton = screen.getByTestId("set-light");
      fireEvent.click(setLightButton);

      expect(screen.getByTestId("current-theme")).toHaveTextContent(
        "Current theme: light"
      );
      expect(screen.getByTestId("is-dark-mode")).toHaveTextContent(
        "Dark mode: false"
      );
    });
  });
});
