"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Brain,
  Target,
  Lightbulb,
  Settings,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Eye,
  Headphones,
  FileText,
  Zap,
} from "lucide-react";

interface OnboardingData {
  // Learning Preferences
  learningStyle: string;
  difficultyLevel: string;
  pacePreference: string;

  // Interests & Goals
  subjectInterests: string[];
  learningGoals: string[];
  customGoal: string;

  // Communication Preferences
  explanationStyle: string;
  feedbackStyle: string;
  languageLevel: string;

  // Personal Preferences
  timeZone: string;
  studySchedule: string[];
  sessionLength: number;
}

interface OnboardingFlowProps {
  onComplete: (data?: OnboardingData) => void;
  onSkip: () => void;
  isEditMode?: boolean;
}

const steps = [
  {
    title: "Learning Style",
    description: "How do you learn best?",
    icon: Brain,
  },
  {
    title: "Interests & Goals",
    description: "What would you like to learn?",
    icon: Target,
  },
  {
    title: "Communication",
    description: "How should I explain concepts?",
    icon: Lightbulb,
  },
  {
    title: "Schedule",
    description: "When do you prefer to study?",
    icon: Settings,
  },
];

const subjects = [
  "Mathematics",
  "Science",
  "Programming",
  "Languages",
  "History",
  "Literature",
  "Physics",
  "Chemistry",
  "Biology",
  "Economics",
  "Philosophy",
  "Art",
  "Music",
  "Business",
  "Psychology",
];

const commonGoals = [
  "Pass an exam",
  "Learn a new skill",
  "Improve grades",
  "Professional development",
  "Personal interest",
  "Academic research",
];

const learningStyleOptions = [
  {
    value: "VISUAL",
    label: "Visual",
    description: "Charts, diagrams, and visual aids",
    icon: Eye,
  },
  {
    value: "AUDITORY",
    label: "Auditory",
    description: "Explanations and discussions",
    icon: Headphones,
  },
  {
    value: "KINESTHETIC",
    label: "Hands-on",
    description: "Practical examples and activities",
    icon: Zap,
  },
  {
    value: "READING",
    label: "Reading",
    description: "Text-based learning materials",
    icon: FileText,
  },
  {
    value: "BALANCED",
    label: "Balanced",
    description: "Mix of all learning styles",
    icon: Brain,
  },
];

export function OnboardingFlow({
  onComplete,
  onSkip,
  isEditMode = false,
}: OnboardingFlowProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<OnboardingData>({
    learningStyle: "",
    difficultyLevel: "",
    pacePreference: "",
    subjectInterests: [],
    learningGoals: [],
    customGoal: "",
    explanationStyle: "",
    feedbackStyle: "",
    languageLevel: "",
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    studySchedule: [],
    sessionLength: 30,
  });

  const progress = ((currentStep + 1) / steps.length) * 100;

  // Load existing profile data when in edit mode
  useEffect(() => {
    if (isEditMode) {
      const loadProfile = async () => {
        setIsLoading(true);
        try {
          const response = await fetch("/api/profile");
          if (response.ok) {
            const { profile } = await response.json();
            if (profile) {
              setData({
                learningStyle: profile.learningStyle || "",
                difficultyLevel: profile.difficultyLevel || "",
                pacePreference: profile.pacePreference || "",
                subjectInterests: profile.subjectInterests || [],
                learningGoals: profile.learningGoals || [],
                customGoal: "",
                explanationStyle: profile.explanationStyle || "",
                feedbackStyle: profile.feedbackStyle || "",
                languageLevel: profile.languageLevel || "",
                timeZone:
                  profile.timeZone ||
                  Intl.DateTimeFormat().resolvedOptions().timeZone,
                studySchedule: profile.studySchedule || [],
                sessionLength: profile.sessionLength || 30,
              });
            }
          }
        } catch (error) {
          console.error("Failed to load profile:", error);
        } finally {
          setIsLoading(false);
        }
      };
      loadProfile();
    }
  }, [isEditMode]);

  const handleNext = async () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Save onboarding data to database
      setIsLoading(true);
      try {
        const response = await fetch("/api/profile", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        });

        if (response.ok) {
          // Small delay to ensure database transaction is committed
          await new Promise((resolve) => setTimeout(resolve, 100));
          onComplete(data);
        } else {
          console.error("Failed to save profile");
          // Still complete onboarding even if save fails
          onComplete(data);
        }
      } catch (error) {
        console.error("Error saving profile:", error);
        // Still complete onboarding even if save fails
        onComplete(data);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const updateData = (
    field: keyof OnboardingData,
    value: string | string[] | number
  ) => {
    setData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleArrayItem = (field: keyof OnboardingData, item: string) => {
    const currentArray = data[field] as string[];
    const newArray = currentArray.includes(item)
      ? currentArray.filter((i) => i !== item)
      : [...currentArray, item];
    updateData(field, newArray);
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 0:
        return (
          data.learningStyle && data.difficultyLevel && data.pacePreference
        );
      case 1:
        return data.subjectInterests.length > 0;
      case 2:
        return (
          data.explanationStyle && data.feedbackStyle && data.languageLevel
        );
      case 3:
        return true; // Schedule is optional
      default:
        return false;
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">
                How do you learn best?
              </h3>
              <RadioGroup
                value={data.learningStyle}
                onValueChange={(value) => updateData("learningStyle", value)}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {learningStyleOptions.map((option) => {
                  const Icon = option.icon;
                  return (
                    <div
                      key={option.value}
                      className="flex items-center space-x-2"
                    >
                      <RadioGroupItem value={option.value} id={option.value} />
                      <Label
                        htmlFor={option.value}
                        className="flex items-center space-x-3 cursor-pointer flex-1 p-4 rounded-lg border hover:bg-muted/50"
                      >
                        <Icon className="h-5 w-5 text-primary" />
                        <div>
                          <div className="font-medium">{option.label}</div>
                          <div className="text-sm text-muted-foreground">
                            {option.description}
                          </div>
                        </div>
                      </Label>
                    </div>
                  );
                })}
              </RadioGroup>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">
                What&apos;s your current level?
              </h3>
              <RadioGroup
                value={data.difficultyLevel}
                onValueChange={(value) => updateData("difficultyLevel", value)}
                className="grid grid-cols-2 md:grid-cols-4 gap-3"
              >
                {["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"].map(
                  (level) => (
                    <div key={level} className="flex items-center space-x-2">
                      <RadioGroupItem value={level} id={level} />
                      <Label
                        htmlFor={level}
                        className="cursor-pointer capitalize"
                      >
                        {level.toLowerCase()}
                      </Label>
                    </div>
                  )
                )}
              </RadioGroup>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">
                Learning pace preference
              </h3>
              <RadioGroup
                value={data.pacePreference}
                onValueChange={(value) => updateData("pacePreference", value)}
                className="grid grid-cols-3 gap-3"
              >
                {[
                  { value: "SLOW", label: "Take my time" },
                  { value: "MODERATE", label: "Balanced pace" },
                  { value: "FAST", label: "Move quickly" },
                ].map((pace) => (
                  <div key={pace.value} className="flex items-center space-x-2">
                    <RadioGroupItem value={pace.value} id={pace.value} />
                    <Label htmlFor={pace.value} className="cursor-pointer">
                      {pace.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">
                What subjects interest you?
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {subjects.map((subject) => (
                  <div key={subject} className="flex items-center space-x-2">
                    <Checkbox
                      id={subject}
                      checked={data.subjectInterests.includes(subject)}
                      onCheckedChange={() =>
                        toggleArrayItem("subjectInterests", subject)
                      }
                    />
                    <Label htmlFor={subject} className="cursor-pointer text-sm">
                      {subject}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Learning goals</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                {commonGoals.map((goal) => (
                  <div key={goal} className="flex items-center space-x-2">
                    <Checkbox
                      id={goal}
                      checked={data.learningGoals.includes(goal)}
                      onCheckedChange={() =>
                        toggleArrayItem("learningGoals", goal)
                      }
                    />
                    <Label htmlFor={goal} className="cursor-pointer text-sm">
                      {goal}
                    </Label>
                  </div>
                ))}
              </div>

              <div>
                <Label htmlFor="customGoal" className="text-sm font-medium">
                  Custom goal (optional)
                </Label>
                <Textarea
                  id="customGoal"
                  placeholder="Describe your specific learning goal..."
                  value={data.customGoal}
                  onChange={(e) => updateData("customGoal", e.target.value)}
                  className="mt-2"
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Explanation style</h3>
              <RadioGroup
                value={data.explanationStyle}
                onValueChange={(value) => updateData("explanationStyle", value)}
                className="space-y-3"
              >
                {[
                  {
                    value: "CONCISE",
                    label: "Concise",
                    desc: "Brief, to-the-point explanations",
                  },
                  {
                    value: "DETAILED",
                    label: "Detailed",
                    desc: "Thorough, comprehensive explanations",
                  },
                  {
                    value: "STEP_BY_STEP",
                    label: "Step-by-step",
                    desc: "Methodical, guided approach",
                  },
                  {
                    value: "EXAMPLE_HEAVY",
                    label: "Example-heavy",
                    desc: "Lots of examples and analogies",
                  },
                ].map((style) => (
                  <div
                    key={style.value}
                    className="flex items-center space-x-2"
                  >
                    <RadioGroupItem value={style.value} id={style.value} />
                    <Label
                      htmlFor={style.value}
                      className="cursor-pointer flex-1"
                    >
                      <div className="font-medium">{style.label}</div>
                      <div className="text-sm text-muted-foreground">
                        {style.desc}
                      </div>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Feedback style</h3>
              <RadioGroup
                value={data.feedbackStyle}
                onValueChange={(value) => updateData("feedbackStyle", value)}
                className="grid grid-cols-1 md:grid-cols-2 gap-3"
              >
                {[
                  { value: "DIRECT", label: "Direct" },
                  { value: "ENCOURAGING", label: "Encouraging" },
                  { value: "ANALYTICAL", label: "Analytical" },
                  { value: "SOCRATIC", label: "Socratic" },
                ].map((style) => (
                  <div
                    key={style.value}
                    className="flex items-center space-x-2"
                  >
                    <RadioGroupItem value={style.value} id={style.value} />
                    <Label
                      htmlFor={style.value}
                      className="cursor-pointer capitalize"
                    >
                      {style.label.toLowerCase()}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">
                Language complexity
              </h3>
              <RadioGroup
                value={data.languageLevel}
                onValueChange={(value) => updateData("languageLevel", value)}
                className="grid grid-cols-2 md:grid-cols-4 gap-3"
              >
                {["SIMPLE", "INTERMEDIATE", "TECHNICAL", "ACADEMIC"].map(
                  (level) => (
                    <div key={level} className="flex items-center space-x-2">
                      <RadioGroupItem value={level} id={level} />
                      <Label
                        htmlFor={level}
                        className="cursor-pointer capitalize"
                      >
                        {level.toLowerCase()}
                      </Label>
                    </div>
                  )
                )}
              </RadioGroup>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">
                Preferred session length
              </h3>
              <Select
                value={data.sessionLength.toString()}
                onValueChange={(value) =>
                  updateData("sessionLength", parseInt(value))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select session length" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="45">45 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                  <SelectItem value="90">1.5 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">
                Study schedule (optional)
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  "Monday",
                  "Tuesday",
                  "Wednesday",
                  "Thursday",
                  "Friday",
                  "Saturday",
                  "Sunday",
                ].map((day) => (
                  <div key={day} className="flex items-center space-x-2">
                    <Checkbox
                      id={day}
                      checked={data.studySchedule.includes(day)}
                      onCheckedChange={() =>
                        toggleArrayItem("studySchedule", day)
                      }
                    />
                    <Label htmlFor={day} className="cursor-pointer text-sm">
                      {day.slice(0, 3)}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/50 flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl">
        <CardHeader className="text-center">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="text-sm font-medium">
                {isEditMode
                  ? "Update Your Learning Profile"
                  : "Setup Your Learning Profile"}
              </span>
            </div>
            <Button variant="ghost" size="sm" onClick={onSkip}>
              {isEditMode ? "Cancel" : "Skip for now"}
            </Button>
          </div>

          <Progress value={progress} className="mb-6" />

          <div className="flex items-center justify-center space-x-8 mb-6">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === currentStep;
              const isCompleted = index < currentStep;

              return (
                <div
                  key={index}
                  className="flex flex-col items-center space-y-2"
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : isCompleted
                        ? "bg-green-500 text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <Icon className="w-5 h-5" />
                    )}
                  </div>
                  <div className="text-center">
                    <div
                      className={`text-sm font-medium ${
                        isActive ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {step.title}
                    </div>
                    <div className="text-xs text-muted-foreground hidden md:block">
                      {step.description}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <CardTitle className="text-2xl">{steps[currentStep].title}</CardTitle>
          <p className="text-muted-foreground">
            {steps[currentStep].description}
          </p>
        </CardHeader>

        <CardContent>
          {renderStep()}

          <div className="flex items-center justify-between mt-8 pt-6 border-t">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 0}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>

            <div className="text-sm text-muted-foreground">
              Step {currentStep + 1} of {steps.length}
            </div>

            <Button onClick={handleNext} disabled={!isStepValid() || isLoading}>
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                <>
                  {currentStep === steps.length - 1 ? "Complete Setup" : "Next"}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
