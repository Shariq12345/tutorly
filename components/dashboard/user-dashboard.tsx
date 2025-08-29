"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Calendar,
  Clock,
  MessageSquare,
  Trophy,
  Target,
  TrendingUp,
  BookOpen,
  Brain,
} from "lucide-react";

interface UserAnalytics {
  totalConversations: number;
  totalMessages: number;
  totalStudyTime: number;
  averageSessionLength: number;
  streakDays: number;
  conceptsLearned: number;
  questionsAsked: number;
  problemsSolved: number;
  helpRequestCount: number;
  topSubjects: string[];
  strugglingAreas: string[];
  achievedGoals: string[];
  skillLevels: Record<string, string>;
  lastActiveDate: string;
}

interface UserProfile {
  learningStyle: string;
  difficultyLevel: string;
  pacePreference: string;
  subjectInterests: string[];
  learningGoals: string[];
  explanationStyle: string;
  feedbackStyle: string;
  languageLevel: string;
  studySchedule: string[];
  sessionLength: number;
}

export function UserDashboard() {
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsRes, profileRes] = await Promise.all([
          fetch("/api/analytics"),
          fetch("/api/profile"),
        ]);

        if (analyticsRes.ok) {
          const analyticsData = await analyticsRes.json();
          setAnalytics(analyticsData);
        }

        if (profileRes.ok) {
          const profileData = await profileRes.json();
          setProfile(profileData);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="grid gap-6">
          <div className="h-8 w-48 bg-muted animate-pulse rounded" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const studyHours = Math.floor((analytics?.totalStudyTime || 0) / 3600);
  const studyMinutes = Math.floor(
    ((analytics?.totalStudyTime || 0) % 3600) / 60
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Learning Dashboard
          </h1>
          <p className="text-muted-foreground">
            Track your progress and insights
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-yellow-500" />
          <span className="text-lg font-semibold">
            {analytics?.streakDays || 0} day streak
          </span>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {studyHours}h {studyMinutes}m
            </div>
            <p className="text-xs text-muted-foreground">
              Avg: {Math.round((analytics?.averageSessionLength || 0) / 60)}min
              per session
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversations</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics?.totalConversations || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {analytics?.totalMessages || 0} total messages
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Concepts Learned
            </CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics?.conceptsLearned || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {analytics?.problemsSolved || 0} problems solved
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Questions Asked
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics?.questionsAsked || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Stay curious and keep learning!
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Learning Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Learning Profile
            </CardTitle>
            <CardDescription>
              Your personalized learning preferences
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {profile ? (
              <>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Learning Style:</span>
                    <p className="text-muted-foreground capitalize">
                      {profile.learningStyle?.toLowerCase() || "Not set"}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium">Difficulty Level:</span>
                    <p className="text-muted-foreground capitalize">
                      {profile.difficultyLevel?.toLowerCase() || "Not set"}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium">Pace:</span>
                    <p className="text-muted-foreground capitalize">
                      {profile.pacePreference?.toLowerCase() || "Not set"}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium">Session Length:</span>
                    <p className="text-muted-foreground">
                      {profile.sessionLength || "Not set"}{" "}
                      {profile.sessionLength ? "minutes" : ""}
                    </p>
                  </div>
                </div>

                {profile.subjectInterests?.length > 0 && (
                  <div>
                    <span className="font-medium text-sm">
                      Subject Interests:
                    </span>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {profile.subjectInterests?.map((subject) => (
                        <Badge
                          key={subject}
                          variant="secondary"
                          className="text-xs"
                        >
                          {subject}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {profile.learningGoals?.length > 0 && (
                  <div>
                    <span className="font-medium text-sm">Learning Goals:</span>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {profile.learningGoals?.map((goal) => (
                        <Badge key={goal} variant="outline" className="text-xs">
                          <Target className="h-3 w-3 mr-1" />
                          {goal}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="text-muted-foreground text-sm">
                Complete your profile to see personalized insights
              </p>
            )}
          </CardContent>
        </Card>

        {/* Progress & Achievements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Progress & Achievements
            </CardTitle>
            <CardDescription>Your learning milestones</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {analytics?.topSubjects && analytics.topSubjects.length > 0 && (
              <div>
                <span className="font-medium text-sm">Strong Subjects:</span>
                <div className="flex flex-wrap gap-1 mt-2">
                  {analytics.topSubjects.map((subject) => (
                    <Badge key={subject} variant="default" className="text-xs">
                      {subject}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {analytics?.achievedGoals && analytics.achievedGoals.length > 0 && (
              <div>
                <span className="font-medium text-sm">Achieved Goals:</span>
                <div className="flex flex-wrap gap-1 mt-2">
                  {analytics.achievedGoals.map((goal) => (
                    <Badge
                      key={goal}
                      variant="default"
                      className="text-xs bg-green-100 text-green-800"
                    >
                      <Trophy className="h-3 w-3 mr-1" />
                      {goal}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {analytics?.strugglingAreas &&
              analytics.strugglingAreas.length > 0 && (
                <div>
                  <span className="font-medium text-sm">
                    Areas for Improvement:
                  </span>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {analytics.strugglingAreas.map((area) => (
                      <Badge
                        key={area}
                        variant="destructive"
                        className="text-xs"
                      >
                        {area}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

            <Separator />

            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium text-sm">
                  Learning Consistency
                </span>
                <span className="text-xs text-muted-foreground">
                  {analytics?.streakDays || 0} days
                </span>
              </div>
              <Progress
                value={Math.min(((analytics?.streakDays || 0) / 30) * 100, 100)}
                className="h-2"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Keep your streak going! Learning every day builds strong habits.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Study Schedule */}
      {profile?.studySchedule && profile.studySchedule.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Study Schedule
            </CardTitle>
            <CardDescription>Your preferred study days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {[
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday",
              ].map((day) => (
                <Badge
                  key={day}
                  variant={
                    profile.studySchedule?.includes(day) ? "default" : "outline"
                  }
                  className="text-xs"
                >
                  {day.slice(0, 3)}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
