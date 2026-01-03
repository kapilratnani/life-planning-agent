import React, { useState } from 'react';
import { Calendar, Clock } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIME_SLOTS = [
    '00:00', '01:00', '02:00', '03:00', '04:00', '05:00',
    '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
    '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
    '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'
];

function AvailabilityStep({ data, updateData }) {
    const [selectedType, setSelectedType] = useState('busy');
    const [showAdvanced, setShowAdvanced] = useState(false);

    const applyPreset = (preset) => {
        let slots = [];

        if (preset === 'weekday-9-5') {
            // Standard 9-5 weekdays
            ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].forEach(day => {
                slots.push({
                    day_of_week: day,
                    start_time: '09:00',
                    end_time: '17:00',
                    slot_type: 'busy'
                });
            });
        } else if (preset === 'weekend-free') {
            // Weekends free
            ['Saturday', 'Sunday'].forEach(day => {
                slots.push({
                    day_of_week: day,
                    start_time: '00:00',
                    end_time: '23:59',
                    slot_type: 'free'
                });
            });
        }

        updateData('availability', {
            ...data.availability,
            slots: [...data.availability.slots, ...slots]
        });
    };

    const addCustomSlot = (day, startTime, endTime) => {
        const newSlot = {
            day_of_week: day,
            start_time: startTime,
            end_time: endTime,
            slot_type: selectedType
        };

        updateData('availability', {
            ...data.availability,
            slots: [...data.availability.slots, newSlot]
        });
    };

    const removeSlot = (index) => {
        const newSlots = data.availability.slots.filter((_, i) => i !== index);
        updateData('availability', {
            ...data.availability,
            slots: newSlots
        });
    };

    const toggleSyncToCalendar = () => {
        updateData('availability', {
            ...data.availability,
            sync_to_calendar: !data.availability.sync_to_calendar
        });
    };

    const clearAll = () => {
        updateData('availability', {
            ...data.availability,
            slots: []
        });
    };

    return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-4">
                    <Calendar size={24} className="text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">Your Schedule</h2>
                <p className="text-gray-600 mt-2">Define your busy and free time slots</p>
            </div>

            {/* Presets */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                    Quick Presets
                </label>
                <div className="grid grid-cols-2 gap-3">
                    <button
                        type="button"
                        onClick={() => applyPreset('weekday-9-5')}
                        className="px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 text-blue-700 font-medium transition"
                    >
                        🕒 Weekday 9-5
                    </button>
                    <button
                        type="button"
                        onClick={() => applyPreset('weekend-free')}
                        className="px-4 py-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 text-green-700 font-medium transition"
                    >
                        🌴 Weekends Free
                    </button>
                </div>
            </div>

            {/* Current Slots */}
            {data.availability.slots.length > 0 && (
                <div>
                    <div className="flex justify-between items-center mb-3">
                        <label className="text-sm font-medium text-gray-700">
                            Your Schedule ({data.availability.slots.length} slots)
                        </label>
                        <button
                            onClick={clearAll}
                            className="text-xs text-red-600 hover:text-red-700 font-medium"
                        >
                            Clear All
                        </button>
                    </div>
                    <div className="max-h-48 overflow-y-auto space-y-2 border border-gray-200 rounded-lg p-3 bg-gray-50">
                        {data.availability.slots.map((slot, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-white rounded border border-gray-200">
                                <div className="flex items-center gap-3">
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${slot.slot_type === 'busy'
                                            ? 'bg-red-100 text-red-700'
                                            : 'bg-green-100 text-green-700'
                                        }`}>
                                        {slot.slot_type}
                                    </span>
                                    <span className="text-sm font-medium text-gray-700">{slot.day_of_week}</span>
                                    <span className="text-sm text-gray-600">{slot.start_time} - {slot.end_time}</span>
                                </div>
                                <button
                                    onClick={() => removeSlot(index)}
                                    className="text-red-500 hover:text-red-700 text-sm"
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Advanced Builder */}
            <div>
                <button
                    type="button"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                    {showAdvanced ? '− Hide' : '+ Show'} Advanced Builder
                </button>

                {showAdvanced && (
                    <div className="mt-4 p-4 border border-gray-200 rounded-lg bg-gray-50 space-y-4">
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setSelectedType('busy')}
                                className={`flex-1 px-3 py-2 rounded-md font-medium transition ${selectedType === 'busy'
                                        ? 'bg-red-500 text-white'
                                        : 'bg-white text-gray-700 border border-gray-300'
                                    }`}
                            >
                                Busy
                            </button>
                            <button
                                type="button"
                                onClick={() => setSelectedType('free')}
                                className={`flex-1 px-3 py-2 rounded-md font-medium transition ${selectedType === 'free'
                                        ? 'bg-green-500 text-white'
                                        : 'bg-white text-gray-700 border border-gray-300'
                                    }`}
                            >
                                Free
                            </button>
                        </div>

                        <SimpleSlotBuilder onAdd={addCustomSlot} selectedType={selectedType} />
                    </div>
                )}
            </div>

            {/* Sync to Calendar Option */}
            <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <input
                    type="checkbox"
                    id="sync-calendar"
                    checked={data.availability.sync_to_calendar}
                    onChange={toggleSyncToCalendar}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <label htmlFor="sync-calendar" className="text-sm text-gray-700">
                    <span className="font-medium">Sync busy slots to Google Calendar</span>
                    <span className="block text-xs text-gray-600 mt-1">
                        Block your busy times in your calendar automatically
                    </span>
                </label>
            </div>
        </div>
    );
}

function SimpleSlotBuilder({ onAdd, selectedType }) {
    const [day, setDay] = useState('Monday');
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('17:00');

    const handleAdd = () => {
        onAdd(day, startTime, endTime);
    };

    return (
        <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Day</label>
                    <select
                        value={day}
                        onChange={(e) => setDay(e.target.value)}
                        className="w-full px-2 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        {DAYS.map(d => (
                            <option key={d} value={d}>{d.slice(0, 3)}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Start</label>
                    <select
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-full px-2 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        {TIME_SLOTS.map(t => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">End</label>
                    <select
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="w-full px-2 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        {TIME_SLOTS.map(t => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                </div>
            </div>
            <button
                type="button"
                onClick={handleAdd}
                className="w-full px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 font-medium transition"
            >
                Add {selectedType} slot
            </button>
        </div>
    );
}

export default AvailabilityStep;
