import React from 'react';

const VideoEditorPanel: React.FC = () => {
  return (
    <div className="flex flex-col h-full bg-gray-900 p-6 overflow-hidden">
      <h2 className="text-3xl font-bold text-gray-100 mb-6 text-center">
        🎬 Video Editor <span className="text-purple-400"> (Beta)</span>
      </h2>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 overflow-hidden">
        {/* Video Preview */}
        <div className="md:col-span-2 bg-gray-800 rounded-lg shadow-xl overflow-hidden flex items-center justify-center relative border border-gray-700">
          <img
            src="https://images.unsplash.com/photo-1542204620-83395ac9866e?q=80&w=2940&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
            alt="Video Preview"
            className="w-full h-full object-cover opacity-70"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-40">
            <svg className="w-24 h-24 text-purple-400 mb-4" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd"></path></svg>
            <p className="text-white text-xl font-semibold">Project Placeholder</p>
            <p className="text-gray-300 text-sm">Upload or select a video to start editing.</p>
          </div>
          {/* Simulated Collaboration: Active Users */}
          <div className="absolute top-4 right-4 flex items-center space-x-2 bg-gray-700 bg-opacity-70 backdrop-blur-sm px-3 py-1 rounded-full text-sm text-gray-200 shadow-md">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            <span>2 Editors Online</span>
          </div>
        </div>

        {/* Tools and Comments Sidebar */}
        <div className="md:col-span-1 flex flex-col space-y-6">
          {/* AI Film Enhancement Tools */}
          <div className="bg-gray-800 rounded-lg shadow-xl p-4 border border-gray-700">
            <h3 className="text-lg font-semibold text-gray-100 mb-3">AI Enhancement Tools</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <button className="bg-indigo-700 hover:bg-indigo-600 text-white py-2 px-3 rounded-md transition-colors flex items-center justify-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
                Aspect Ratio
              </button>
              <button className="bg-purple-700 hover:bg-purple-600 text-white py-2 px-3 rounded-md transition-colors flex items-center justify-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                Scene Enhance
              </button>
              <button className="bg-pink-700 hover:bg-pink-600 text-white py-2 px-3 rounded-md transition-colors flex items-center justify-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                Voice Enhance
              </button>
              <button className="bg-teal-700 hover:bg-teal-600 text-white py-2 px-3 rounded-md transition-colors flex items-center justify-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8V9a1 1 0 10-1-1h-1a1 1 0 10-1 1v1m0 4v1a1 1 0 101 1h1a1 1 0 101-1v-1m-4 0h-1a1 1 0 00-1 1v1a1 1 0 001 1h1a1 1 0 001-1v-1m4 0h-1a1 1 0 00-1 1v1a1 1 0 001 1h1a1 1 0 001-1v-1"></path></svg>
                Auto-Crop
              </button>
            </div>
          </div>

          {/* Collaboration Comments */}
          <div className="bg-gray-800 rounded-lg shadow-xl p-4 border border-gray-700 flex-1 flex flex-col">
            <h3 className="text-lg font-semibold text-gray-100 mb-3">Collaboration Comments</h3>
            <div className="flex-1 overflow-y-auto space-y-4 text-sm text-gray-300">
              <div className="bg-gray-700 p-3 rounded-md shadow-inner">
                <p><span className="font-semibold text-purple-300">Jane:</span> "Love the color grade here! Maybe a bit more contrast in this scene?"</p>
                <span className="text-xs text-gray-400 mt-1 block">2 hours ago</span>
              </div>
              <div className="bg-gray-700 p-3 rounded-md shadow-inner">
                <p><span className="font-semibold text-indigo-300">Mark:</span> "Agreed, let's try 'IMAX Enhanced' for this sequence."</p>
                <span className="text-xs text-gray-400 mt-1 block">1 hour ago</span>
              </div>
            </div>
            <div className="mt-4">
              <input
                type="text"
                placeholder="Add a comment..."
                className="w-full p-2 rounded-md bg-gray-700 text-gray-100 border border-gray-600 focus:ring-1 focus:ring-purple-500"
                aria-label="Add collaboration comment"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Timeline Placeholder */}
      <div className="bg-gray-800 rounded-lg shadow-xl p-4 border border-gray-700 min-h-[150px] flex items-center justify-center">
        <p className="text-gray-400 text-xl font-medium">Video Timeline (Real-time Collaboration)</p>
      </div>

      {/* Floating Action Button */}
      <button className="fixed bottom-8 right-8 bg-gradient-to-r from-purple-600 to-pink-600 text-white p-5 rounded-full shadow-2xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 transform hover:scale-110 active:scale-95 z-40"
              aria-label="Create new video or import scene">
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
      </button>
    </div>
  );
};

export default VideoEditorPanel;
