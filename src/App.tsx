import React, { useState } from 'react';
import { Search, Droplets, Sun, Leaf, Send, Loader2, Heart, Nut, Package } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface PlantCareData {
  name: string;
  watering_frequency?: string;
  light_requirement?: string;
  maintenance_tips?: string;
  nutrient_requirement?: string;
  package_of_practice?: string;
  benefits?: string;
  image?: string;
}

function App() {
  const [plantName, setPlantName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [plantData, setPlantData] = useState<PlantCareData | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plantName.trim()) return;

    setIsLoading(true);
    setError('');
    setNotFound(false);
    setPlantData(null);

    try {
      const response = await fetch(import.meta.env.VITE_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ plantName: plantName.trim() }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error:', response.status, response.statusText, 'Body:', errorText);
        setError(`API Error: ${response.status} - ${response.statusText}. Please try again.`);
        return;
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.error('Received non-JSON response from API:', await response.text());
        setError('Invalid response from the server. Please contact support.');
        return;
      }

      const data = await response.json();
      console.log('API Response:', data);

      const plantInfo: PlantCareData = {
        name: data.name || data.plantName || plantName.trim(),
        watering_frequency: Array.isArray(data.watering_frequency)
          ? data.watering_frequency.join('\n')
          : data.watering_frequency || data.wateringFrequency || '',
        light_requirement: Array.isArray(data.light_requirement)
          ? data.light_requirement.join('\n')
          : data.light_requirement || data.lightRequirement || '',
        maintenance_tips: Array.isArray(data.maintenance_tips)
          ? data.maintenance_tips.map((tip: string) => `* ${tip}`).join('\n')
          : data.maintenance_tips || data.maintenanceTips || '',
        nutrient_requirement: Array.isArray(data.nutrient_requirement)
          ? data.nutrient_requirement.map((tip: string) => `* ${tip}`).join('\n')
          : data.nutrient_requirement || data.nutrientRequirement || '',
        package_of_practice: Array.isArray(data.package_of_practice)
          ? data.package_of_practice.join('\n')
          : data.package_of_practice || data.packageOfPractice || '',
        benefits: Array.isArray(data.benefits)
          ? data.benefits.map((tip: string) => `* ${tip}`).join('\n')
          : data.benefits || '',
        image: data.image || data.imageUrl || '',
      };

      if (
        plantInfo.watering_frequency ||
        plantInfo.light_requirement ||
        plantInfo.maintenance_tips ||
        plantInfo.nutrient_requirement ||
        plantInfo.benefits ||
        plantInfo.package_of_practice ||
        plantInfo.image
      ) {
        setPlantData(plantInfo);
      } else {
        setNotFound(true);
      }
    } catch (err) {
      console.error('Error fetching plant care data:', err);
      setError(`Network error: ${err instanceof Error ? err.message : 'Unknown error'}.`);
    } finally {
      setIsLoading(false);
    }
  };

  const openTelegram = () => {
    window.open('https://t.me/TechnicalaiagentBot', '_blank');
  };

  // Define custom components for ReactMarkdown to apply styling
  const markdownComponents = {
    p: ({ children }: { children: React.ReactNode }) => <p className="text-gray-600">{children}</p>,
    ul: ({ children }: { children: React.ReactNode }) => <ul className="text-gray-600 list-disc pl-5">{children}</ul>,
    li: ({ children }: { children: React.ReactNode }) => <li className="text-gray-600">{children}</li>,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-100 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-leaf-pattern bg-opacity-10 pointer-events-none" />

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-green-700 mb-2 flex items-center justify-center gap-2">
            <span>🌱</span> Indoor Plant Care Assistant
          </h1>
          <p className="text-gray-600">Your personal guide to happy indoor plants</p>
        </header>

        {/* Daily Reminder Banner */}
        <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 mb-6 text-center text-gray-600 shadow-sm">
          <p>🌼 Daily care reminders are sent via email at 9 AM</p>
        </div>

        {/* Search Section */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={24} />
            <input
              type="text"
              value={plantName}
              onChange={(e) => setPlantName(e.target.value)}
              placeholder="Enter your plant name..."
              className="w-full pl-12 pr-4 py-4 bg-white/70 border border-gray-200/50 rounded-xl text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400/50 focus:border-transparent transition-all duration-200 text-lg"
              disabled={isLoading}
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Searching...
                </>
              ) : (
                <>
                  <Send size={20} />
                  Get Care Guide
                </>
              )}
            </button>
          </div>
        </form>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-xl mb-6 text-center">
            <p>{error}</p>
          </div>
        )}

        {/* Results Section */}
        {notFound && (
          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 text-center">
            <div className="flex justify-center mb-4">
              <Search className="text-gray-400" size={48} />
            </div>
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">Plant Not Found</h2>
            <p className="text-gray-600">No record found. Added to our care list – check back soon!</p>
          </div>
        )}

        {plantData && (
          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 shadow-sm">
            {plantData.image && (
              <img
                src={plantData.image}
                alt={plantData.name}
                className="w-full h-64 object-cover rounded-lg mb-6"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            )}
            <h2 className="text-3xl font-semibold text-green-700 mb-6">{plantData.name}</h2>

            {plantData.watering_frequency && (
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <Droplets size={24} className="text-blue-500" />
                  Watering
                </h3>
                <ReactMarkdown components={markdownComponents}>{plantData.watering_frequency}</ReactMarkdown>
              </div>
            )}

            {plantData.light_requirement && (
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <Sun size={24} className="text-yellow-500" />
                  Light
                </h3>
                <ReactMarkdown components={markdownComponents}>{plantData.light_requirement}</ReactMarkdown>
              </div>
            )}

            {plantData.maintenance_tips && (
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <Leaf size={24} className="text-green-500" />
                  Care Tips
                </h3>
                <ReactMarkdown components={markdownComponents}>{plantData.maintenance_tips}</ReactMarkdown>
              </div>
            )}

            {plantData.nutrient_requirement && (
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <Nut size={24} className="text-brown-500" />
                  Nutrient Needs
                </h3>
                <ReactMarkdown components={markdownComponents}>{plantData.nutrient_requirement}</ReactMarkdown>
              </div>
            )}

            {plantData.benefits && (
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <Heart size={24} className="text-red-500" />
                  Key Benefits
                </h3>
                <ReactMarkdown components={markdownComponents}>{plantData.benefits}</ReactMarkdown>
              </div>
            )}

            {plantData.package_of_practice && (
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <Package size={24} className="text-purple-500" />
                  Package of Practice
                </h3>
                <ReactMarkdown components={markdownComponents}>{plantData.package_of_practice}</ReactMarkdown>
              </div>
            )}
          </div>
        )}

        {/* Floating Telegram Button */}
        <button
          onClick={openTelegram}
          className="fixed bottom-6 right-6 bg-green-500 text-white p-4 rounded-full shadow-lg hover:bg-green-600 transition-colors"
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.02-.58.05-.86-.22-1.33-.47-.81-.43-1.27-.69-2.06-.88-.91-.21-.32-.66.2-1.04.07-.05.52-.36 1.27-.88 2.07-1.45 2.54-1.88 2.75-1.88.06 0 .1.01.14.04.04.03.06.07.04.11-.02.05-.26.32-.71.73-.83.77-1.74 1.56-2.1 1.88-.25.22-.43.39-.55.49-.3.25-.55.45-.88.49-.07 0-.14 0-.22-.02-.28-.06-.48-.25-.6-.38-.25-.27-.45-.66-.66-1.17-.5-1.22-1.03-2.58-1.59-4.02-.14-.37-.28-.74-.41-1.07-.14-.34-.27-.65-.39-.92-.02-.04-.04-.08-.06-.12-.02-.05-.04-.09-.06-.13-.02-.04-.03-.07-.04-.1 0-.02-.01-.04-.01-.06-.01-.06-.02-.12-.03-.18 0-.02-.01-.04-.01-.06 0-.03-.01-.05-.01-.08 0-.02 0-.04.01-.06.01-.06.03-.12.06-.18.03-.06.07-.12.12-.18.06-.06.13-.11.21-.15l.06-.03c.09-.04.19-.06.29-.06.09 0 .18.02.26.06.15.06.28.17.38.31 1.03 1.44 2.19 3.47 2.88 4.57.22.35.42.66.61.94.17.25.33.47.48.66.2.25.38.47.56.66.11.12.22.23.34.33.07.06.14.11.22.16.09.05.18.09.28.12.06.02.12.03.18.04.06.01.12.01.18.01.03 0 .07 0 .10-.01.06-.01.12-.03.18-.06.09-.04.17-.09.25-.15.09-.07.17-.15.24-.24.29-.36.51-.81.67-1.31.31-.99.48-2.22.48-3.61 0-1.36-.15-2.73-.44-4.03z" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default App;