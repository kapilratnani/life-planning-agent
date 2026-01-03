import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar as CalIcon, CheckCircle, AlertCircle, Upload } from 'lucide-react';

const API_URL = 'http://localhost:8000';

function CalendarStep({ data, updateData }) {
    const [connected, setConnected] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [checking, setChecking] = useState(true);
    const [credentialsUploaded, setCredentialsUploaded] = useState(false);
    const [uploadingFile, setUploadingFile] = useState(false);

    useEffect(() => {
        checkConnection();
    }, []);

    const checkConnection = async () => {
        setChecking(true);
        try {
            const res = await axios.get(`${API_URL}/auth/status`);
            setConnected(res.data.connected);
            updateData('calendarConnected', res.data.connected);
        } catch (e) {
            console.error('Error checking calendar status:', e);
        } finally {
            setChecking(false);
        }
    };

    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        setUploadingFile(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('file', file);

            await axios.post(`${API_URL}/auth/upload-credentials`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            setCredentialsUploaded(true);
        } catch (e) {
            console.error('Upload error:', e);
            setError('Failed to upload credentials file. Please try again.');
        } finally {
            setUploadingFile(false);
        }
    };

    const handleConnect = async () => {
        setLoading(true);
        setError(null);
        try {
            await axios.post(`${API_URL}/auth/connect`);
            await checkConnection();
        } catch (e) {
            console.error('Connection error:', e);
            const errorMsg = e.response?.data?.detail || 'Failed to connect to Google Calendar. Please check the console for details.';
            setError(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-4">
                    <CalIcon size={24} className="text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">Google Calendar</h2>
                <p className="text-gray-600 mt-2">Connect your calendar for automatic scheduling</p>
            </div>

            <div className="space-y-4">
                {checking ? (
                    <div className="text-center py-8">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        <p className="mt-2 text-sm text-gray-600">Checking connection status...</p>
                    </div>
                ) : connected ? (
                    <div className="p-6 bg-green-50 border border-green-200 rounded-lg text-center">
                        <CheckCircle size={48} className="text-green-600 mx-auto mb-3" />
                        <h3 className="text-lg font-semibold text-green-800 mb-1">Connected!</h3>
                        <p className="text-sm text-green-700">
                            Your Google Calendar is connected and ready to use.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="p-6 bg-blue-50 border border-blue-200 rounded-lg">
                            <h3 className="font-semibold text-blue-900 mb-2">Why connect your calendar?</h3>
                            <ul className="space-y-2 text-sm text-blue-800">
                                <li className="flex items-start gap-2">
                                    <span className="text-blue-600 mt-0.5">✓</span>
                                    <span>Automatically schedule your goals based on free time</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-blue-600 mt-0.5">✓</span>
                                    <span>Sync events and avoid scheduling conflicts</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-blue-600 mt-0.5">✓</span>
                                    <span>Track your progress with calendar integration</span>
                                </li>
                            </ul>
                        </div>

                        {/* Step 1: Upload Credentials */}
                        <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                            <h4 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
                                <span className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full text-sm">1</span>
                                Upload Credentials
                            </h4>
                            <p className="text-sm text-gray-600 mb-3">
                                Upload your <code className="bg-gray-200 px-1 rounded">credentials.json</code> file from Google Cloud Console
                            </p>

                            {credentialsUploaded ? (
                                <div className="flex items-center gap-2 text-green-700 text-sm">
                                    <CheckCircle size={16} />
                                    <span>Credentials uploaded successfully</span>
                                </div>
                            ) : (
                                <label className="block">
                                    <input
                                        type="file"
                                        accept=".json"
                                        onChange={handleFileUpload}
                                        disabled={uploadingFile}
                                        className="hidden"
                                        id="credentials-upload"
                                    />
                                    <label
                                        htmlFor="credentials-upload"
                                        className="flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 cursor-pointer transition"
                                    >
                                        <Upload size={18} className="text-gray-600" />
                                        <span className="text-sm font-medium text-gray-700">
                                            {uploadingFile ? 'Uploading...' : 'Choose credentials.json'}
                                        </span>
                                    </label>
                                </label>
                            )}
                        </div>

                        {/* Step 2: Authenticate */}
                        <div className={`p-4 border border-gray-200 rounded-lg ${!credentialsUploaded ? 'bg-gray-50 opacity-60' : 'bg-white'}`}>
                            <h4 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
                                <span className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full text-sm">2</span>
                                Authorize Access
                            </h4>
                            <p className="text-sm text-gray-600 mb-3">
                                Click below to authorize LifeOS to access your Google Calendar
                            </p>

                            {error && (
                                <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                                    <AlertCircle size={18} className="text-red-600 mt-0.5 flex-shrink-0" />
                                    <p className="text-sm text-red-700">{error}</p>
                                </div>
                            )}

                            <button
                                onClick={handleConnect}
                                disabled={loading || !credentialsUploaded}
                                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                            >
                                {loading ? 'Connecting...' : 'Authorize Google Calendar'}
                            </button>
                        </div>

                        <p className="text-xs text-center text-gray-500">
                            This step is optional. You can skip and connect later from settings.
                        </p>

                        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <p className="text-xs text-yellow-800">
                                <strong>📝 Note:</strong> Get your credentials.json from{' '}
                                <a
                                    href="https://console.cloud.google.com/apis/credentials"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="underline hover:text-yellow-900"
                                >
                                    Google Cloud Console
                                </a>
                                . Create an OAuth 2.0 Client ID for a Desktop application.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default CalendarStep;
