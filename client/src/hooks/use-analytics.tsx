import { useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { trackPageView, trackPageViewCustom } from '../lib/analytics';

export const useAnalytics = () => {
  const [location] = useLocation();
  const prevLocationRef = useRef<string>(location);
  
  useEffect(() => {
    // Track initial page load
    trackPageView(location);
    trackPageViewCustom(location);
  }, []);
  
  useEffect(() => {
    if (location !== prevLocationRef.current) {
      // Track route changes
      trackPageView(location);
      trackPageViewCustom(location);
      prevLocationRef.current = location;
    }
  }, [location]);
};
