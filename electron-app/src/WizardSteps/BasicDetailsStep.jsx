import React from 'react';
import { User } from 'lucide-react';

function BasicDetailsStep({ data, updateData }) {
    const handleChange = (field, value) => {
        updateData('basicDetails', {
            ...data.basicDetails,
            [field]: value
        });
    };

    return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-4">
                    <User size={24} className="text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">Tell us about yourself</h2>
                <p className="text-gray-600 mt-2">This helps us personalize your experience</p>
            </div>

            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name *
                    </label>
                    <input
                        type="text"
                        value={data.basicDetails.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        placeholder="John Doe"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Date of Birth *
                    </label>
                    <input
                        type="date"
                        value={data.basicDetails.date_of_birth}
                        onChange={(e) => handleChange('date_of_birth', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Sex *
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                        {['Male', 'Female', 'Other'].map((option) => (
                            <button
                                key={option}
                                type="button"
                                onClick={() => handleChange('sex', option)}
                                className={`px-4 py-3 rounded-lg border-2 font-medium transition ${data.basicDetails.sex === option
                                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                                    }`}
                            >
                                {option}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Work Field / Profession
                    </label>
                    <input
                        type="text"
                        value={data.basicDetails.work_field || ''}
                        onChange={(e) => handleChange('work_field', e.target.value)}
                        placeholder="e.g., Software Engineering, Healthcare, Education"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                        This helps us provide better personalized suggestions
                    </p>
                </div>
            </div>
        </div>
    );
}

export default BasicDetailsStep;
