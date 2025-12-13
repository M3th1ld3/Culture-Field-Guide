import { useUser, useAuth as useClerkAuth } from "@clerk/clerk-react";
import { useQuery } from "@tanstack/react-query";

export function useAuth() {
  const { user: clerkUser, isLoaded, isSignedIn } = useUser();
  const { getToken } = useClerkAuth();

  const { data: dbUser, isLoading: isDbLoading } = useQuery({
    queryKey: ["/api/auth/user"],
    enabled: isSignedIn,
    retry: false,
  });

  return {
    user: dbUser || (clerkUser ? {
      id: clerkUser.id,
      email: clerkUser.primaryEmailAddress?.emailAddress,
      firstName: clerkUser.firstName,
      lastName: clerkUser.lastName,
      profileImageUrl: clerkUser.imageUrl,
    } : null),
    isLoading: !isLoaded || (isSignedIn && isDbLoading),
    isAuthenticated: isSignedIn,
    getToken,
  };
}
