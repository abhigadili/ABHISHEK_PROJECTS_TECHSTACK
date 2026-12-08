import {
  ArrowDown,
  ArrowUp,
  CheckCircle,
  Frown,
  Loader2,
  Meh,
  MessageSquare,
  Send,
  Smile,
  Star,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { useEffect, useState } from "react";

import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Button, Card, CardContent, ProgressIndicator, SectionHeader, Accordion } from "../../index";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";
import { useTheme } from "../../theme";

const Feedback = () => {
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [progress, setProgress] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsPageLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);
  const [rating, setRating] = useState<number | null>(null);
  const [satisfaction, setSatisfaction] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState<string>("");
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<boolean>(false);
  const [thumbsUpPressed, setThumbsUpPressed] = useState<boolean>(false);
  const [thumbsDownPressed, setThumbsDownPressed] = useState<boolean>(false);
  const { theme } = useTheme();

  useEffect(() => {
    if (isLoading) {
      const timer = setInterval(() => {
        setProgress((oldProgress) => {
          const newProgress = oldProgress + 1;
          if (newProgress >= 100) {
            clearInterval(timer);
            setIsLoading(false);
            return 100;
          }
          return newProgress;
        });
      }, 50);

      return () => {
        clearInterval(timer);
      };
    }
  }, [isLoading]);

  const startLoading = (): void => {
    setProgress(0);
    setIsLoading(true);
  };

  const handleRatingClick = (value: number): void => {
    setRating(value);
  };

  const handleSatisfactionClick = (value: string): void => {
    setSatisfaction(value);
  };

  const handleFeedbackSubmit = (): void => {
    setFeedbackSubmitted(true);
    setTimeout(() => {
      setFeedbackSubmitted(false);
      setFeedbackText("");
    }, 3000);
  };

  const handleThumbsUp = (): void => {
    setThumbsUpPressed(!thumbsUpPressed);
    if (thumbsDownPressed) setThumbsDownPressed(false);
  };

  const handleThumbsDown = (): void => {
    setThumbsDownPressed(!thumbsDownPressed);
    if (thumbsUpPressed) setThumbsUpPressed(false);
  };

  if (isPageLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
        title="Feedback Patterns"
        description="Collect and display user feedback with progress indicators, ratings, surveys, and interactive components."
        icon={<MessageSquare className="w-8 h-8" />}
      />

      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">
          {/* Progress Indicators */}
          <section id="progress" className="mb-12">
            <SectionHeader title="Progress Indicators" />
            <div className="space-y-8">
              <Card>
                <CardContent>
                  <div className="space-y-6">
                    <SectionHeader
                      title="Linear Progress Bar"
                      description="Shows completion percentage for file uploads, form submissions, or data processing tasks. Use for operations with known completion states."
                    />

                    <div className="space-y-4 p-6 bg-[--md-sys-color-surface-container] rounded">
                      <ProgressIndicator
                        value={isLoading ? progress : 75}
                        color="primary"
                        className="h-3"
                      />
                      <div className="flex items-center justify-between">
                        <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                          {isLoading
                            ? progress === 100
                              ? "Complete!"
                              : `Processing... ${progress}%`
                            : "Example: 75% complete"}
                        </p>
                        <Button
                          variant="outlined"
                          size="medium"
                          onClick={startLoading}
                          disabled={isLoading}
                        >
                          {isLoading ? "Loading..." : "Start Loading"}
                        </Button>
                      </div>
                    </div>

                    <Accordion
                      title="Show Code"
                      variant="code"
                      defaultExpanded={false}
                    >
                      <div className="space-y-4">
                        <div>
                          <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                            Add these imports at the top of your{" "}
                            <code>App.tsx</code> page:
                          </div>
                          <CodeBlock
                            language="tsx"
                            code={`import React, { useState, useEffect } from 'react';
import { Button, ProgressIndicator } from '@lm-org/rds';
import { Loader2 } from 'lucide-react';`}
                          />
                        </div>
                        <div>
                          <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                            Add this code above the &apos;return&apos; statement
                            in <code>App.tsx</code> page:
                          </div>
                          <CodeBlock
                            language="tsx"
                            code={`const [progress, setProgress] = useState<number>(0);
const [isLoading, setIsLoading] = useState<boolean>(false);

useEffect(() => {
  if (isLoading) {
    const timer = setInterval(() => {
      setProgress((oldProgress) => {
        const newProgress = oldProgress + 1;
        if (newProgress >= 100) {
          clearInterval(timer);
          setIsLoading(false);
          return 100;
        }
        return newProgress;
      });
    }, 50);

    return () => {
      clearInterval(timer);
    };
  }
}, [isLoading]);

const startLoading = (): void => {
  setProgress(0);
  setIsLoading(true);
};`}
                          />
                        </div>
                        <div>
                          <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                            Add this code inside your page, between the{" "}
                            <code>&lt;ThemeProvider&gt;</code> tags:
                          </div>
                          <CodeBlock
                            language="tsx"
                            code={`<div className="space-y-4 p-6 bg-[--md-sys-color-surface-container] rounded">
  <ProgressIndicator 
    value={isLoading ? progress : 75} 
    color="primary" 
    className="h-3"
  />
  <div className="flex items-center justify-between">
    <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
      {isLoading 
        ? (progress === 100 ? 'Complete!' : \`Processing... \${progress}%\`)
        : 'Example: 75% complete'
      }
    </p>
    <Button 
      variant="outlined" 
      size="medium"
      onClick={startLoading}
      disabled={isLoading}
    >
      {isLoading ? 'Loading...' : 'Start Loading'}
    </Button>
  </div>
</div>`}
                          />
                        </div>
                      </div>
                    </Accordion>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent>
                  <div className="space-y-6">
                    <SectionHeader
                      title="Loading Spinner"
                      description="Indicates ongoing processes without specific completion percentage, like API calls or data fetching. Use for operations with unknown duration."
                    />

                    <div className="p-6 bg-[--md-sys-color-surface-container] rounded">
                      <div className="flex items-center gap-3">
                        <Loader2 className="w-5 h-5 animate-spin text-[--md-sys-color-primary]" />
                        <span className="text-[--md-sys-color-on-surface]">
                          Processing your request...
                        </span>
                      </div>
                    </div>

                    <Accordion
                      title="Show Code"
                      variant="code"
                      defaultExpanded={false}
                    >
                      <div className="space-y-4">
                        <div>
                          <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                            Add these imports at the top of your{" "}
                            <code>App.tsx</code> page:
                          </div>
                          <CodeBlock
                            language="tsx"
                            code={`import React from 'react';
import { Loader2 } from 'lucide-react';`}
                          />
                        </div>
                        <div>
                          <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                            Add this code inside your page, between the{" "}
                            <code>&lt;ThemeProvider&gt;</code> tags:
                          </div>
                          <CodeBlock
                            language="tsx"
                            code={`<div className="p-6 bg-[--md-sys-color-surface-container] rounded">
  <div className="flex items-center gap-3">
    <Loader2 className="w-5 h-5 animate-spin text-[--md-sys-color-primary]" />
    <span className="text-[--md-sys-color-on-surface]">Processing your request...</span>
  </div>
</div>`}
                          />
                        </div>
                      </div>
                    </Accordion>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Rating System */}
          <section id="rating" className="mb-12">
            <SectionHeader title="Rating System" />
            <Card>
              <CardContent>
                <div className="space-y-6">
                  <SectionHeader
                    title="Star Rating"
                    description="Collect user ratings for products, services, or experiences with interactive star selection."
                  />

                  <div className="p-6 bg-[--md-sys-color-surface-container] rounded">
                    <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      How would you rate your experience?
                    </h4>
                    <div className="flex gap-2 mb-6">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          onClick={() => handleRatingClick(value)}
                          className={`p-2 rounded-full transition-colors ${rating === value
                            ? ""
                            : " text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-highest]"
                            }`}
                        >
                          <Star
                            className="w-6 h-6"
                            fill={
                              rating !== null && value <= rating
                                ? theme === 'dark' ? "var(--md-sys-color-primary)" : "var(--md-sys-color-secondary)"
                                : "none"
                            }
                            stroke={
                              rating !== null && value <= rating
                                ? theme === 'dark' ? "var(--md-sys-color-primary)" : "var(--md-sys-color-secondary)"
                                : "var(--md-sys-color-on-surface-variant)"
                            }
                          />
                        </button>
                      ))}
                    </div>
                    <p className="text-[--md-sys-color-on-surface-variant] text-sm">
                      {rating === null
                        ? "Select a rating"
                        : rating === 5
                          ? "Excellent! Thank you for your feedback."
                          : rating === 4
                            ? "Great! Thanks for your positive feedback."
                            : rating === 3
                              ? "Thanks for your feedback. We're always looking to improve."
                              : rating === 2
                                ? "We're sorry your experience wasn't better. We'll work on it."
                                : "We apologize for the poor experience. We'll do better."}
                    </p>
                  </div>

                  <Accordion
                    title="Show Code"
                    variant="code"
                    defaultExpanded={false}
                  >
                    <div className="space-y-4">
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add these imports at the top of your{" "}
                          <code>App.tsx</code> page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`import React, { useState } from 'react';
import { Star } from 'lucide-react';`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code above the &apos;return&apos; statement
                          in <code>App.tsx</code> page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`const [rating, setRating] = useState<number | null>(null);

const handleRatingClick = (value: number): void => {
  setRating(value);
};`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code inside your page, between the{" "}
                          <code>&lt;ThemeProvider&gt;</code> tags:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`<div className="p-6 bg-[--md-sys-color-surface-container] rounded">
  <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">How would you rate your experience?</h4>
  <div className="flex gap-2 mb-6">
    {[1, 2, 3, 4, 5].map((value) => (
      <button
        key={value}
        onClick={() => handleRatingClick(value)}
        className={\`p-2 rounded-full transition-colors \${rating === value
          ? ''
          : ' text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-highest]'
          }\`}
      >
        <Star
          className="w-6 h-6"
          fill={rating !== null && value <= rating ? 'var(--md-sys-color-secondary)' : 'none'}
          stroke={rating !== null && value <= rating ? 'var(--md-sys-color-secondary)' : 'var(--md-sys-color-on-surface-variant)'}
        />
      </button>
    ))}
  </div>
  <p className="text-[--md-sys-color-on-surface-variant] text-sm">
    {rating === null ? 'Select a rating' :
      rating === 5 ? 'Excellent! Thank you for your feedback.' :
        rating === 4 ? 'Great! Thanks for your positive feedback.' :
          rating === 3 ? 'Thanks for your feedback. We\\'re always looking to improve.' :
            rating === 2 ? 'We\\'re sorry your experience wasn\\'t better. We\\'ll work on it.' :
              'We apologize for the poor experience. We\\'ll do better.'}
  </p>
</div>`}
                        />
                      </div>
                    </div>
                  </Accordion>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Satisfaction Survey */}
          <section id="satisfaction" className="mb-12">
            <SectionHeader title="Satisfaction Survey" />
            <Card>
              <CardContent>
                <div className="space-y-6">
                  <SectionHeader
                    title="Emoji-Based Feedback"
                    description="Quick satisfaction feedback using intuitive emoji reactions for user experience assessment."
                  />

                  <div className="p-6 bg-[--md-sys-color-surface-container] rounded">
                    <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      How satisfied are you with our service?
                    </h4>
                    <div className="flex flex-wrap gap-4 mb-6">
                      <button
                        onClick={() => handleSatisfactionClick("happy")}
                        className={`flex flex-col items-center p-4 rounded transition-colors ${satisfaction === "happy"
                          ? "bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container]"
                          : "bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-highest]"
                          }`}
                      >
                        <Smile className="w-8 h-8 mb-2" />
                        <span>Satisfied</span>
                      </button>
                      <button
                        onClick={() => handleSatisfactionClick("neutral")}
                        className={`flex flex-col items-center p-4 rounded transition-colors ${satisfaction === "neutral"
                          ? "bg-[--md-sys-color-secondary-container] text-[--md-sys-color-on-secondary-container]"
                          : "bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-highest]"
                          }`}
                      >
                        <Meh className="w-8 h-8 mb-2" />
                        <span>Neutral</span>
                      </button>
                      <button
                        onClick={() => handleSatisfactionClick("unhappy")}
                        className={`flex flex-col items-center p-4 rounded transition-colors ${satisfaction === "unhappy"
                          ? "bg-[--md-sys-color-error-container] text-[--md-sys-color-on-error-container]"
                          : "bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-highest]"
                          }`}
                      >
                        <Frown className="w-8 h-8 mb-2" />
                        <span>Unsatisfied</span>
                      </button>
                    </div>
                    {satisfaction && (
                      <div className="mt-4">
                        <label
                          htmlFor="feedback"
                          className="block text-[--md-sys-color-on-surface] mb-2"
                        >
                          Tell us more about your experience:
                        </label>
                        <div className="relative">
                          <textarea
                            id="feedback"
                            value={feedbackText}
                            onChange={(e) => setFeedbackText(e.target.value)}
                            className="w-full p-3 rounded border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface] text-[--md-sys-color-on-surface] focus:outline-none focus:ring-2 focus:ring-[--md-sys-color-primary] focus:border-transparent min-h-[100px]"
                            placeholder="Your feedback helps us improve..."
                          />
                          <button
                            onClick={handleFeedbackSubmit}
                            disabled={!feedbackText.trim()}
                            className={`absolute bottom-3 right-3 p-2 rounded-full ${feedbackText.trim()
                              ? "bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] hover:bg-[--md-sys-color-primary]/90"
                              : "bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface-variant]"
                              } transition-colors`}
                          >
                            <Send className="w-5 h-5" />
                          </button>
                        </div>
                        {feedbackSubmitted && (
                          <div className="mt-2 text-[--md-sys-color-success] flex items-center gap-2">
                            <CheckCircle className="w-4 h-4" />
                            <span>Thank you for your feedback!</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <Accordion
                    title="Show Code"
                    variant="code"
                    defaultExpanded={false}
                  >
                    <div className="space-y-4">
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add these imports at the top of your{" "}
                          <code>App.tsx</code> page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`import React, { useState } from 'react';
import { Smile, Meh, Frown, Send, CheckCircle } from 'lucide-react';`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code above the &apos;return&apos; statement
                          in <code>App.tsx</code> page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`const [satisfaction, setSatisfaction] = useState<string | null>(null);
const [feedbackText, setFeedbackText] = useState<string>('');
const [feedbackSubmitted, setFeedbackSubmitted] = useState<boolean>(false);

const handleSatisfactionClick = (value: string): void => {
  setSatisfaction(value);
};

const handleFeedbackSubmit = (): void => {
  setFeedbackSubmitted(true);
  setTimeout(() => {
    setFeedbackSubmitted(false);
    setFeedbackText('');
  }, 3000);
};`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code inside your page, between the{" "}
                          <code>&lt;ThemeProvider&gt;</code> tags:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`<div className="p-6 bg-[--md-sys-color-surface-container] rounded">
  <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">How satisfied are you with our service?</h4>
  <div className="flex flex-wrap gap-4 mb-6">
    <button
      onClick={() => handleSatisfactionClick('happy')}
      className={\`flex flex-col items-center p-4 rounded transition-colors \${satisfaction === 'happy'
        ? 'bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container]'
        : 'bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-highest]'
        }\`}
    >
      <Smile className="w-8 h-8 mb-2" />
      <span>Satisfied</span>
    </button>
    <button
      onClick={() => handleSatisfactionClick('neutral')}
      className={\`flex flex-col items-center p-4 rounded transition-colors \${satisfaction === 'neutral'
        ? 'bg-[--md-sys-color-secondary-container] text-[--md-sys-color-on-secondary-container]'
        : 'bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-highest]'
        }\`}
    >
      <Meh className="w-8 h-8 mb-2" />
      <span>Neutral</span>
    </button>
    <button
      onClick={() => handleSatisfactionClick('unhappy')}
      className={\`flex flex-col items-center p-4 rounded transition-colors \${satisfaction === 'unhappy'
        ? 'bg-[--md-sys-color-error-container] text-[--md-sys-color-on-error-container]'
        : 'bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-highest]'
        }\`}
    >
      <Frown className="w-8 h-8 mb-2" />
      <span>Unsatisfied</span>
    </button>
  </div>
  {satisfaction && (
    <div className="mt-4">
      <label htmlFor="feedback" className="block text-[--md-sys-color-on-surface] mb-2">Tell us more about your experience:</label>
      <div className="relative">
        <textarea
          id="feedback"
          value={feedbackText}
          onChange={(e) => setFeedbackText(e.target.value)}
          className="w-full p-3 rounded border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface] text-[--md-sys-color-on-surface] focus:outline-none focus:ring-2 focus:ring-[--md-sys-color-primary] focus:border-transparent min-h-[100px]"
          placeholder="Your feedback helps us improve..."
        />
        <button
          onClick={handleFeedbackSubmit}
          disabled={!feedbackText.trim()}
          className={\`absolute bottom-3 right-3 p-2 rounded-full \${feedbackText.trim()
            ? 'bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] hover:bg-[--md-sys-color-primary]/90'
            : 'bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface-variant]'
            } transition-colors\`}
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
      {feedbackSubmitted && (
        <div className="mt-2 text-[--md-sys-color-success] flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span>Thank you for your feedback!</span>
        </div>
      )}
    </div>
  )}
</div>`}
                        />
                      </div>
                    </div>
                  </Accordion>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Metrics and KPIs */}
          <section id="metrics" className="mb-12">
            <SectionHeader title="Metrics and KPIs" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <Card>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                        Conversion Rate
                      </h4>
                      <div className="flex items-center gap-1 text-[--md-sys-color-success]">
                        <ArrowUp className="w-4 h-4" />
                        <span className="text-body-small font-medium">+2.5%</span>
                      </div>
                    </div>
                    <div className="flex items-end gap-2">
                      <span className="text-2xl font-bold text-[--md-sys-color-on-surface]">
                        24.8%
                      </span>
                      <span className="text-[--md-sys-color-on-surface-variant] text-sm">
                        vs 22.3% last month
                      </span>
                    </div>
                    <div className="mt-4">
                      <ProgressIndicator
                        value={75}
                        color="success"
                        className="h-1"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                        Bounce Rate
                      </h4>
                      <div className="flex items-center gap-1 text-[--md-sys-color-error]">
                        <ArrowDown className="w-4 h-4" />
                        <span className="text-body-small font-medium">-1.2%</span>
                      </div>
                    </div>
                    <div className="flex items-end gap-2">
                      <span className="text-2xl font-bold text-[--md-sys-color-on-surface]">
                        32.4%
                      </span>
                      <span className="text-[--md-sys-color-on-surface-variant] text-sm">
                        vs 33.6% last month
                      </span>
                    </div>
                    <div className="mt-4">
                      <ProgressIndicator
                        value={60}
                        color="error"
                        className="h-1"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                        User Satisfaction
                      </h4>
                      <div className="flex items-center gap-1 text-[--md-sys-color-primary]">
                        <ArrowUp className="w-4 h-4" />
                        <span className="text-body-small font-medium">+0.3</span>
                      </div>
                    </div>
                    <div className="flex items-end gap-2">
                      <span className="text-2xl font-bold text-[--md-sys-color-on-surface]">
                        4.7/5
                      </span>
                      <span className="text-[--md-sys-color-on-surface-variant] text-sm">
                        vs 4.4/5 last month
                      </span>
                    </div>
                    <div className="flex gap-1 mt-4">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <Star
                          key={value}
                          className={`w-5 h-5 ${value <= 4
                            ? "text-[--md-sys-color-secondary] fill-[--md-sys-color-secondary]"
                            : value <= 4.7
                              ? "text-[--md-sys-color-secondary]"
                              : "text-[--md-sys-color-outline-variant]"
                            }`}
                        />
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Accordion
              title="Show Code"
              variant="code"
              defaultExpanded={false}
              className="mt-6"
            >
              <div className="space-y-4">
                <div>
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import React from 'react';
import { Card, CardContent, ProgressIndicator } from '@lm-org/rds';
import { ArrowUp, ArrowDown, Star } from 'lucide-react';`}
                  />
                </div>
                <div>
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="grid grid-cols-1 gap-6 md:grid-cols-3">
  <Card>
    <CardContent>
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-body-medium text-[--md-sys-color-on-surface-variant]">Conversion Rate</h4>
          <div className="flex items-center gap-1 text-[--md-sys-color-success]">
            <ArrowUp className="w-4 h-4" />
            <span className="text-body-small font-medium">+2.5%</span>
          </div>
        </div>
        <div className="flex items-end gap-2">
          <span className="text-2xl font-bold text-[--md-sys-color-on-surface]">24.8%</span>
          <span className="text-[--md-sys-color-on-surface-variant] text-sm">vs 22.3% last month</span>
        </div>
        <div className="mt-4">
          <ProgressIndicator value={75} color="success" className="h-1" />
        </div>
      </div>
    </CardContent>
  </Card>

  <Card>
    <CardContent>
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-body-medium text-[--md-sys-color-on-surface-variant]">Bounce Rate</h4>
          <div className="flex items-center gap-1 text-[--md-sys-color-error]">
            <ArrowDown className="w-4 h-4" />
            <span className="text-body-small font-medium">-1.2%</span>
          </div>
        </div>
        <div className="flex items-end gap-2">
          <span className="text-2xl font-bold text-[--md-sys-color-on-surface]">32.4%</span>
          <span className="text-[--md-sys-color-on-surface-variant] text-sm">vs 33.6% last month</span>
        </div>
        <div className="mt-4">
          <ProgressIndicator value={60} color="error" className="h-1" />
        </div>
      </div>
    </CardContent>
  </Card>

  <Card>
    <CardContent>
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-body-medium text-[--md-sys-color-on-surface-variant]">User Satisfaction</h4>
          <div className="flex items-center gap-1 text-[--md-sys-color-primary]">
            <ArrowUp className="w-4 h-4" />
            <span className="text-body-small font-medium">+0.3</span>
          </div>
        </div>
        <div className="flex items-end gap-2">
          <span className="text-2xl font-bold text-[--md-sys-color-on-surface]">4.7/5</span>
          <span className="text-[--md-sys-color-on-surface-variant] text-sm">vs 4.4/5 last month</span>
        </div>
        <div className="flex gap-1 mt-4">
          {[1, 2, 3, 4, 5].map((value) => (
            <Star
              key={value}
              className={\`w-5 h-5 \${value <= 4 ? 'text-[--md-sys-color-secondary] fill-[--md-sys-color-secondary]' : value <= 4.7 ? 'text-[--md-sys-color-secondary]' : 'text-[--md-sys-color-outline-variant]'}\`}
            />
          ))}
        </div>
      </div>
    </CardContent>
  </Card>
</div>`}
                  />
                </div>
              </div>
            </Accordion>
          </section>

          {/* Simple Feedback */}
          <section id="simple" className="mb-12">
            <SectionHeader title="Simple Feedback" />
            <Card>
              <CardContent>
                <div className="space-y-6">
                  <SectionHeader
                    title="Quick Thumbs Up/Down"
                    description="Binary feedback collection for quick user sentiment on content, articles, or help documentation."
                  />
                  <div className="p-6 bg-[--md-sys-color-surface-container] rounded">
                    <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      Was this helpful?
                    </h4>
                    <div className="flex gap-4">
                      <Button
                        variant={thumbsUpPressed ? "filled" : "outlined"}
                        size="medium"
                        onClick={handleThumbsUp}
                        startIcon={<ThumbsUp className="w-5 h-5" />}
                        className={
                          thumbsUpPressed
                            ? "bg-[--md-sys-color-success] text-[--md-sys-color-on-success] hover:bg-[--md-sys-color-success]/90 border-[--md-sys-color-success]"
                            : ""
                        }
                      >
                        Yes {thumbsUpPressed && "(Thanks!)"}
                      </Button>
                      <Button
                        variant={thumbsDownPressed ? "filled" : "outlined"}
                        size="medium"
                        onClick={handleThumbsDown}
                        startIcon={<ThumbsDown className="w-5 h-5" />}
                        className={
                          thumbsDownPressed
                            ? "bg-[--md-sys-color-error] text-[--md-sys-color-on-error] hover:bg-[--md-sys-color-error]/90 border-[--md-sys-color-error]"
                            : ""
                        }
                      >
                        No {thumbsDownPressed && "(Sorry!)"}
                      </Button>
                    </div>
                  </div>

                  <Accordion
                    title="Show Code"
                    variant="code"
                    defaultExpanded={false}
                  >
                    <div className="space-y-4">
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add these imports at the top of your{" "}
                          <code>App.tsx</code> page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`import React, { useState } from 'react';
import { Button } from '@lm-org/rds';
import { ThumbsUp, ThumbsDown } from 'lucide-react';`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code above the &apos;return&apos; statement
                          in <code>App.tsx</code> page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`const [thumbsUpPressed, setThumbsUpPressed] = useState<boolean>(false);
const [thumbsDownPressed, setThumbsDownPressed] = useState<boolean>(false);

const handleThumbsUp = (): void => {
  setThumbsUpPressed(!thumbsUpPressed);
  if (thumbsDownPressed) setThumbsDownPressed(false);
};

const handleThumbsDown = (): void => {
  setThumbsDownPressed(!thumbsDownPressed);
  if (thumbsUpPressed) setThumbsUpPressed(false);
};`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code inside your page, between the{" "}
                          <code>&lt;ThemeProvider&gt;</code> tags:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`<div className="p-6 bg-[--md-sys-color-surface-container] rounded">
  <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">Was this helpful?</h4>
  <div className="flex gap-4">
    <Button
      variant={thumbsUpPressed ? "filled" : "outlined"}
      size="medium"
      onClick={handleThumbsUp}
      startIcon={<ThumbsUp className="w-5 h-5" />}
      className={thumbsUpPressed ? "bg-[--md-sys-color-success] text-[--md-sys-color-on-success] hover:bg-[--md-sys-color-success]/90 border-[--md-sys-color-success]" : ""}
    >
      Yes {thumbsUpPressed && "(Thanks!)"}
    </Button>
    <Button
      variant={thumbsDownPressed ? "filled" : "outlined"}
      size="medium"
      onClick={handleThumbsDown}
      startIcon={<ThumbsDown className="w-5 h-5" />}
      className={thumbsDownPressed ? "bg-[--md-sys-color-error] text-[--md-sys-color-on-error] hover:bg-[--md-sys-color-error]/90 border-[--md-sys-color-error]" : ""}
    >
      No {thumbsDownPressed && "(Sorry!)"}
    </Button>
  </div>
</div>`}
                        />
                      </div>
                    </div>
                  </Accordion>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Guidelines */}
          <section id="guidelines" className="mb-12">
            <SectionHeader title="Best Practices" description="Guidelines for using the feedback with proper accessibility and user experience." variant="h2" />
            <BestPractices
              variant="simple"
              doItems={[
                {
                  text: "Use progress indicators for operations taking longer than 2 seconds",
                },
                {
                  text: "Provide clear, descriptive labels for different progress types",
                },
                { text: "Make feedback interactions immediately responsive" },
                {
                  text: "Use appropriate colors for different feedback types (success, error, warning)",
                },
                {
                  text: "Provide confirmation messages after feedback submission",
                },
                {
                  text: "Keep rating scales consistent throughout your application",
                },
                { text: "Use emoji or icons to make feedback more engaging" },
                { text: "Allow users to change their feedback selections" },
              ]}
              dontItems={[
                {
                  text: "Don't show 'Loading... 100%' after completion - show 'Complete!' instead",
                },
                {
                  text: "Don't make feedback buttons non-interactive or use inconsistent colors",
                },
                {
                  text: "Don't force users to provide feedback for every action",
                },
                {
                  text: "Don't use progress indicators without descriptive text",
                },
                { text: "Don't overwhelm users with too many rating requests" },
                { text: "Don't ignore accessibility in feedback components" },
                { text: "Don't use vague or confusing feedback labels" },
                {
                  text: "Don't forget to provide visual feedback for user interactions",
                },
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Data Display",
              path: "/docs/patterns/data-display",
            }}
            nextPage={{
              title: "Forms",
              path: "/docs/patterns/forms",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Feedback;
