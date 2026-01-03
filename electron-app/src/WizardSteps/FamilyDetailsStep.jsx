import React from 'react';
import { Users, Plus, Trash2 } from 'lucide-react';

function FamilyDetailsStep({ data, updateData }) {
    const handleMaritalStatusChange = (status) => {
        updateData('familyDetails', {
            ...data.familyDetails,
            marital_status: status
        });
    };

    const addDependent = (type) => {
        const newDependent = { type, age: '' };
        updateData('familyDetails', {
            ...data.familyDetails,
            dependents: [...data.familyDetails.dependents, newDependent]
        });
    };

    const removeDependent = (index) => {
        const newDependents = data.familyDetails.dependents.filter((_, i) => i !== index);
        updateData('familyDetails', {
            ...data.familyDetails,
            dependents: newDependents
        });
    };

    const updateDependentAge = (index, age) => {
        const newDependents = [...data.familyDetails.dependents];
        newDependents[index].age = age;
        updateData('familyDetails', {
            ...data.familyDetails,
            dependents: newDependents
        });
    };

    return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 rounded-full mb-4">
                    <Users size={24} className="text-purple-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">Family Details</h2>
                <p className="text-gray-600 mt-2">Help us understand your family situation</p>
            </div>

            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                        Marital Status
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {['Single', 'Married'].map((status) => (
                            <button
                                key={status}
                                type="button"
                                onClick={() => handleMaritalStatusChange(status.toLowerCase())}
                                className={`px-4 py-3 rounded-lg border-2 font-medium transition ${data.familyDetails.marital_status === status.toLowerCase()
                                    ? 'border-purple-500 bg-purple-50 text-purple-700'
                                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                                    }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                        Dependents (Optional)
                    </label>

                    {data.familyDetails.dependents.length > 0 && (
                        <div className="space-y-2 mb-3">
                            {data.familyDetails.dependents.map((dep, index) => (
                                <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                    <span className="text-sm font-medium text-gray-700 capitalize min-w-[60px]">
                                        {dep.type}
                                    </span>
                                    <input
                                        type="number"
                                        value={dep.age}
                                        onChange={(e) => updateDependentAge(index, e.target.value)}
                                        placeholder="Age"
                                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    />
                                    <button
                                        onClick={() => removeDependent(index)}
                                        className="p-2 text-red-500 hover:bg-red-50 rounded-md transition"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => addDependent('child')}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-400 hover:bg-purple-50 text-gray-700 hover:text-purple-700 font-medium transition"
                        >
                            <Plus size={18} />
                            Add Child
                        </button>
                        <button
                            type="button"
                            onClick={() => addDependent('parent')}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-400 hover:bg-purple-50 text-gray-700 hover:text-purple-700 font-medium transition"
                        >
                            <Plus size={18} />
                            Add Parent
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default FamilyDetailsStep;
