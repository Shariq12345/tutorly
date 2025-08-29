"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

interface ProfileData {
  profile?: {
    isOnboardingComplete?: boolean;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export default function ProfileDebugPage() {
  const { data: session } = useSession();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/profile");
      if (response.ok) {
        const data = await response.json();
        setProfileData(data);
      } else {
        setError(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (err) {
      setError(`Error: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user) {
      fetchProfile();
    }
  }, [session]);

  if (!session?.user) {
    return <div className="p-8">Please log in to view profile debug info.</div>;
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Profile Debug Information</h1>

      <div className="mb-4">
        <button
          onClick={fetchProfile}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Refresh Profile Data
        </button>
      </div>

      {loading && <div>Loading...</div>}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          Error: {error}
        </div>
      )}

      {profileData && (
        <div className="space-y-6">
          <div className="bg-gray-100 p-4 rounded">
            <h2 className="text-lg font-semibold mb-2">Onboarding Status</h2>
            <div className="text-lg">
              <span className="font-medium">Is Onboarding Complete: </span>
              <span
                className={
                  profileData.profile?.isOnboardingComplete
                    ? "text-green-600 font-bold"
                    : "text-red-600 font-bold"
                }
              >
                {profileData.profile?.isOnboardingComplete ? "YES" : "NO"}
              </span>
            </div>
          </div>

          <div className="bg-gray-100 p-4 rounded">
            <h2 className="text-lg font-semibold mb-2">Profile Data</h2>
            <pre className="text-sm overflow-auto bg-white p-3 rounded border">
              {JSON.stringify(profileData, null, 2)}
            </pre>
          </div>

          <div className="bg-gray-100 p-4 rounded">
            <h2 className="text-lg font-semibold mb-2">Session Data</h2>
            <pre className="text-sm overflow-auto bg-white p-3 rounded border">
              {JSON.stringify(session, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {!loading && !error && !profileData && (
        <div className="text-gray-600">No profile data found.</div>
      )}
    </div>
  );
}
