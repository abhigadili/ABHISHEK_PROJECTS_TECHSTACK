import { RCX_API_URL } from '../../config';
import ApiClient from '../../services/apiClient';

import { X } from 'lucide-react';
import React, { useContext, useState } from 'react';
import { LoyaltyContext } from '../../App';
import { useMemberData } from '../../hooks/useMemberData';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';

const surveyQuestions = [
  {
    id: 1,
    question: 'Tell us what you like about GAP and its products?',
    type: 'text',
  },
  {
    id: 2,
    question: 'How satisfied are you with your recent purchase experience at GAP?',
    type: 'rating',
    options: [1, 2, 3, 4, 5],
    description: '1 = Strongly Disagree, 5 = Strongly Agree'
  },
  {
    id: 3,
    question: 'What is your estimated spend on GAP products for 2025?',
    type: 'radio',
    options: [
      'Up to $2,500',
      '$2,501 to $5,000',
      '$5,001 to $10,000',
      'Above $10,000'
    ]
  }
];

export function SurveyQuiz() {
  const [showSurveyPopup, setShowSurveyPopup] = useState(false);
  const [surveyAnswers, setSurveyAnswers] = useState({});
  const [surveyResult, setSurveyResult] = useState();
  const [pointsEarned, setPointsEarned] = useState();

  const { loyaltyId } = useContext(LoyaltyContext);
  const { refetch: refetchMemberData } = useMemberData(loyaltyId);

  const resetSurveyStates = () => {
    setSurveyAnswers({});
    setSurveyResult(undefined);
    setPointsEarned(undefined);
  };

  const handleSurveySubmit = async () => {
    try {
      const response = await ApiClient.post(`${RCX_API_URL}/api/v1/activity`, {
        "type": "Survey",
        "date": new Date().toISOString(),
        "srcChannelType": "Web",
        "loyaltyID": loyaltyId,
        "couponCode": 'SUMMER_SURVEY',
      });
      await refetchMemberData(); // Refresh member data after survey completion
      const pointsPurse = response.data.purses?.find((p) => p.name === 'Points');
      setPointsEarned(pointsPurse.new - pointsPurse.prev);
      setSurveyResult('done');
      setSurveyAnswers({});
    } catch (error) {
      console.error('Error submitting survey:', error);
    }
  };

  const renderQuestion = (question, answers, setAnswers, type = 'survey') => {
    switch (question.type) {
      case 'text':
        return (
          <textarea
            className="w-full p-2 border border-black resize-none h-32"
            value={answers[question.id] || ''}
            onChange={(e) => setAnswers({ ...answers, [question.id]: e.target.value })}
          />
        );
      case 'rating':
        return (
          <div>
            <p className="text-sm text-gray-500 mb-2">{question.description}</p>
            <div className="flex gap-4">
              {question.options.map((option) => (
                <button
                  key={option}
                  className={`w-8 h-8 rounded-full border ${answers[question.id] === option
                    ? 'bg-black text-white'
                    : 'border-black'
                    }`}
                  onClick={() => setAnswers({ ...answers, [question.id]: option })}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        );
      case 'radio':
        return (
          <div className="space-y-2">
            {question.options.map((option) => (
              <label key={option} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`${type}-${question.id}`}
                  checked={answers[question.id] === option}
                  onChange={() => setAnswers({ ...answers, [question.id]: option })}
                  className="border-black"
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {/* Survey Card */}
      <Card className="p-6 text-center">
        <img
          src="/logo.svg"
          alt="Logo"
          className="w-32 h-32 mx-auto mb-4"
        />
        <h2 className="text-xl font-bold mb-2">Complete a Survey</h2>
        <p className="text-gray-600 mb-4">Get 100 points</p>
        <p className="text-sm text-gray-500 mb-4">Expires 11/10/2025</p>
        <Button
          variant="primary"
          className="w-full"
          onClick={() => { setShowSurveyPopup(true); setPointsEarned(0); resetSurveyStates() }}
        >
          Participate Now
        </Button>
      </Card>

      {/* Survey Popup */}
      {showSurveyPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          {
            !surveyResult ? (
              <div className="bg-white p-6 max-w-lg w-full mx-4">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold">Complete a Survey</h2>
                  <button
                    onClick={() => { setShowSurveyPopup(false); resetSurveyStates() }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <div className="space-y-6 mb-6">
                  {surveyQuestions.map((question, index) => (
                    <div key={question.id}>
                      <p className="font-medium mb-2">
                        {index + 1}. {question.question}
                      </p>
                      {renderQuestion(question, surveyAnswers, setSurveyAnswers)}
                    </div>
                  ))}
                </div>
                <div className="flex space-x-4">
                  <Button
                    variant="secondary"
                    className="flex-1"
                    onClick={() => { setShowSurveyPopup(false); resetSurveyStates() }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    className="flex-1"
                    onClick={handleSurveySubmit}
                  >
                    Submit
                  </Button>
                </div>
              </div>
            ) : (pointsEarned && (
              <div className="bg-white p-6 max-w-lg w-full mx-4">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold">Complete a Survey</h2>
                  <button
                    onClick={() => setShowSurveyPopup(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <div>
                  <p className="font-medium mb-2">Survey submitted successfully!</p>
                  <p className="font-medium mb-2">You have earned {pointsEarned} Points</p>
                </div>
                <div className="flex space-x-4">
                  <Button
                    variant="primary"
                    className="flex-1"
                    onClick={() => { setShowSurveyPopup(false); resetSurveyStates() }}
                  >
                    Close
                  </Button>
                </div>
              </div>
            ))
          }
        </div>
      )
      }
    </div >
  );
}