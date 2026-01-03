import React, { useState } from 'react';
import axios from 'axios';
import WelcomeStep from './WizardSteps/WelcomeStep';
import BasicDetailsStep from './WizardSteps/BasicDetailsStep';
import FamilyDetailsStep from './WizardSteps/FamilyDetailsStep';
import AvailabilityStep from './WizardSteps/AvailabilityStep';
import AIConfigStep from './WizardSteps/AIConfigStep';
import CalendarStep from './WizardSteps/CalendarStep';
import CompletionStep from './WizardSteps/CompletionStep';

const API_URL = 'http://localhost:8000';

const STEPS = [
    { id: 'welcome', title: 'Welcome', component: WelcomeStep },
    { id: 'basic', title: 'Basic Details', component: BasicDetailsStep },
    { id: 'family', title: 'Family', component: FamilyDetailsStep },
    { id: 'availability', title: 'Availability', component: AvailabilityStep },
    { id: 'ai-config', title: 'AI Configuration', component: AIConfigStep },
    { id: 'calendar', title: 'Calendar', component: CalendarStep },
    { id: 'complete', title: 'Complete', component: CompletionStep },
];

function BootstrapWizard({ onComplete }) {
    const [currentStep, setCurrentStep] = useState(0);
    const [wizardData, setWizardData] = useState({
        basicDetails: { name: '', date_of_birth: '', sex: '', work_field: '' },
        familyDetails: { marital_status: 'single', dependents: [] },
        availability: { slots: [], sync_to_calendar: false },
        aiConfig: { provider: 'openrouter', model: '', api_key: '', base_url: 'https://openrouter.ai/api/v1' },
        calendarConnected: false,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const CurrentStepComponent = STEPS[currentStep].component;

    const handleNext = async () => {
        setError(null);
        setLoading(true);

        try {
            // Save data for current step
            const stepId = STEPS[currentStep].id;

            if (stepId === 'basic') {
                await axios.post(`${API_URL}/bootstrap/user-details`, wizardData.basicDetails);
            } else if (stepId === 'family') {
                await axios.post(`${API_URL}/bootstrap/family-details`, wizardData.familyDetails);
            } else if (stepId === 'availability') {
                await axios.post(`${API_URL}/bootstrap/availability`, wizardData.availability);
            } else if (stepId === 'ai-config') {
                await axios.post(`${API_URL}/bootstrap/ai-config`, wizardData.aiConfig);
            } else if (stepId === 'calendar') {
                // Calendar connection is optional, handled in the step itself
            } else if (stepId === 'complete') {
                // Mark bootstrap as complete
                await axios.post(`${API_URL}/bootstrap/complete`);
                onComplete();
                return;
            }

            // Move to next step
            if (currentStep < STEPS.length - 1) {
                setCurrentStep(currentStep + 1);
            }
        } catch (err) {
            console.error('Error saving wizard data:', err);
            setError(err.response?.data?.detail || 'Failed to save data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const updateWizardData = (section, data) => {
        setWizardData(prev => ({
            ...prev,
            [section]: data
        }));
    };

    const canProceed = () => {
        const stepId = STEPS[currentStep].id;

        if (stepId === 'welcome') return true;
        if (stepId === 'basic') {
            return wizardData.basicDetails.name && wizardData.basicDetails.date_of_birth && wizardData.basicDetails.sex;
        }
        if (stepId === 'family') return true; // Optional fields
        if (stepId === 'availability') return wizardData.availability.slots.length > 0;
        if (stepId === 'ai-config') {
            return wizardData.aiConfig.provider && wizardData.aiConfig.model && wizardData.aiConfig.api_key;
        }
        if (stepId === 'calendar') return true; // Optional
        if (stepId === 'complete') return true;

        return false;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
            <div className="w-full max-w-3xl">
                {/* Progress Bar */}
                <div className="mb-8">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700">
                            Step {currentStep + 1} of {STEPS.length}
                        </span>
                        <span className="text-sm text-gray-500">
                            {STEPS[currentStep].title}
                        </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                            className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
                        />
                    </div>
                </div>

                {/* Wizard Card */}
                <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                            {error}
                        </div>
                    )}

                    <CurrentStepComponent
                        data={wizardData}
                        updateData={updateWizardData}
                        onNext={handleNext}
                    />

                    {/* Navigation Buttons */}
                    <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
                        <button
                            onClick={handleBack}
                            disabled={currentStep === 0 || loading}
                            className="px-6 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Back
                        </button>
                        <button
                            onClick={handleNext}
                            disabled={!canProceed() || loading}
                            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                        >
                            {loading ? 'Saving...' : currentStep === STEPS.length - 1 ? 'Finish' : 'Next'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default BootstrapWizard;
