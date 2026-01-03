import React from 'react';
import { CheckCircle, Sparkles } from 'lucide-react';

function CompletionStep() {
    return (
        <div className="text-center space-y-6 py-8">
            <div className="flex justify-center">
                <div className="relative">
                    <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center animate-pulse">
                        <CheckCircle size={48} className="text-white" />
                    </div>
                    <Sparkles size={24} className="absolute -top-2 -right-2 text-yellow-400 animate-bounce" />
                </div>
            </div>

            <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                    You're All Set!
                </h1>
                <p className="text-lg text-gray-600">
                    Your LifeOS is configured and ready to help you achieve your goals.
                </p>
            </div>

            <div className="max-w-md mx-auto space-y-3 text-left">
                <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                    <span className="text-green-600 text-xl">🎯</span>
                    <div>
                        <h3 className="font-semibold text-green-900 text-sm">Start Adding Goals</h3>
                        <p className="text-xs text-green-700">Create your first goal and let AI plan it for you</p>
                    </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <span className="text-blue-600 text-xl">📅</span>
                    <div>
                        <h3 className="font-semibold text-blue-900 text-sm">Smart Scheduling</h3>
                        <p className="text-xs text-blue-700">Your goals will be scheduled based on your availability</p>
                    </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
                    <span className="text-purple-600 text-xl">🤖</span>
                    <div>
                        <h3 className="font-semibold text-purple-900 text-sm">AI-Powered Insights</h3>
                        <p className="text-xs text-purple-700">Get personalized recommendations and progress tracking</p>
                    </div>
                </div>
            </div>

            <div className="pt-4">
                <p className="text-sm text-gray-500">
                    Click <strong>Finish</strong> to start using LifeOS
                </p>
            </div>
        </div>
    );
}

export default CompletionStep;
