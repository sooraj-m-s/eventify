import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// Scroll to the top of the page whenever the route path changes.
// Back/forward (POP) navigation is left alone so the browser can restore position.
const ScrollToTop = () => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType !== "POP") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [pathname, navigationType]);

  return null;
};

export default ScrollToTop;
