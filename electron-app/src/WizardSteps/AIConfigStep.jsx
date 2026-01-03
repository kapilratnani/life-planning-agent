import React from 'react';
import { Brain, Key } from 'lucide-react';

const AI_PROVIDERS = [
    { id: 'openrouter', name: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1' },
    { id: 'openai', name: 'OpenAI', baseUrl: 'https://api.openai.com/v1' },
    { id: 'anthropic', name: 'Anthropic', baseUrl: 'https://api.anthropic.com/v1' },
    { id: 'custom', name: 'Custom', baseUrl: '' },
];

function AIConfigStep({ data, updateData }) {
    const handleChange = (field, value) => {
        updateData('aiConfig', {
            ...data.aiConfig,
            [field]: value
        });
    };

    const handleProviderChange = (providerId) => {
        const provider = AI_PROVIDERS.find(p => p.id === providerId);
        updateData('aiConfig', {
            ...data.aiConfig,
            provider: providerId,
            base_url: provider?.baseUrl || data.aiConfig.base_url
        });
    };

    return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-100 rounded-full mb-4">
                    <Brain size={24} className="text-indigo-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">AI Configuration</h2>
                <p className="text-gray-600 mt-2">Configure your AI assistant</p>
            </div>

            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        AI Provider *
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        {AI_PROVIDERS.map((provider) => (
                            <button
                                key={provider.id}
                                type="button"
                                onClick={() => handleProviderChange(provider.id)}
                                className={`px-4 py-3 rounded-lg border-2 font-medium transition ${data.aiConfig.provider === provider.id
                                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                                        : 'border-gray-200 hover:border-gray-300 text-gray-700'
                                    }`}
                            >
                                {provider.name}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Model Name *
                    </label>
                    <input
                        type="text"
                        value={data.aiConfig.model}
                        onChange={(e) => handleChange('model', e.target.value)}
                        placeholder="e.g., gpt-4, claude-3-opus, deepseek-v3"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                        Enter the exact model identifier from your provider
                    </p>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        API Key *
                    </label>
                    <div className="relative">
                        <input
                            type="password"
                            value={data.aiConfig.api_key}
                            onChange={(e) => handleChange('api_key', e.target.value)}
                            placeholder="sk-..."
                            className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                        />
                        <Key size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                        Your API key is stored securely and never shared
                    </p>
                </div>

                {(data.aiConfig.provider === 'custom' || data.aiConfig.provider === 'openrouter') && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Base URL {data.aiConfig.provider === 'custom' ? '*' : '(Optional)'}
                        </label>
                        <input
                            type="url"
                            value={data.aiConfig.base_url}
                            onChange={(e) => handleChange('base_url', e.target.value)}
                            placeholder="https://api.example.com/v1"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                        />
                    </div>
                )}

                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800">
                        <strong>💡 Tip:</strong> For OpenRouter, you can use models like "deepseek/deepseek-chat" or "anthropic/claude-3-opus".
                        Check your provider's documentation for available models.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default AIConfigStep;
