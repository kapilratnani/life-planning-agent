import React from 'react';
import { Sparkles } from 'lucide-react';

function WelcomeStep() {
    return (
        <div className="text-center space-y-6">
            <div className="flex justify-center">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                    <Sparkles size={40} className="text-white" />
                </div>
            </div>

            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Welcome to LifeOS
            </h1>

            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Your intelligent life planning assistant that helps you achieve your goals through smart scheduling and AI-powered insights.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl mb-2">🎯</div>
                    <h3 className="font-semibold text-gray-800 mb-1">Goal Planning</h3>
                    <p className="text-sm text-gray-600">AI-powered goal breakdown and scheduling</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl mb-2">📅</div>
                    <h3 className="font-semibold text-gray-800 mb-1">Smart Calendar</h3>
                    <p className="text-sm text-gray-600">Automatic time slot management</p>
                </div>
                <div className="p-4 bg-pink-50 rounded-lg">
                    <div className="text-2xl mb-2">🤖</div>
                    <h3 className="font-semibold text-gray-800 mb-1">AI Assistant</h3>
                    <p className="text-sm text-gray-600">Personalized recommendations</p>
                </div>
            </div>

            <p className="text-sm text-gray-500 mt-8">
                Let's get started by setting up your profile and preferences.
            </p>
        </div>
    );
}

export default WelcomeStep;
