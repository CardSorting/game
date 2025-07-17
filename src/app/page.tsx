import GBAEmulator from '@/components/GBAEmulator';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 overflow-hidden">
      {/* Dynamic background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-pink-400/20 to-orange-600/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-green-400/10 to-blue-600/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>
      
      <div className="relative">
        {/* Enhanced header with better mobile experience */}
        <header className="text-center pt-8 pb-6 px-4 sm:pt-12 sm:pb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-4 sm:mb-6 shadow-xl transform hover:scale-110 transition-transform duration-300">
            <svg className="w-8 h-8 sm:w-10 sm:h-10 text-white" fill="currentColor" viewBox="0 0 20 20" role="img" aria-label="Game controller icon">
              <path fillRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2h-2.22l.123.489.804.804A1 1 0 0113 18H7a1 1 0 01-.707-1.707l.804-.804L7.22 15H5a2 2 0 01-2-2V5zm5.771 7H5V5h10v7H8.771z" clipRule="evenodd" />
            </svg>
          </div>
          
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-3 sm:mb-4 leading-tight">
            Pokemon Unbound
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed px-4">
            Experience the legendary Pokemon Unbound ROM hack with our modern browser-based GBA emulator
          </p>
          
          {/* Status indicator */}
          <div className="mt-4 inline-flex items-center space-x-2 bg-blue-50 border border-blue-200 rounded-full px-4 py-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            <span className="text-blue-700 text-sm font-medium">Pokemon Unbound v2.1.1.1 Ready</span>
          </div>
        </header>
        
        {/* Main emulator with enhanced mobile layout */}
        <main className="px-4 pb-8">
          <div className="flex justify-center mb-8 sm:mb-12">
            <GBAEmulator />
          </div>
        </main>
        
        {/* Enhanced features section with better mobile UX */}
        <section className="px-4 pb-8" aria-label="Features and instructions">
          <div className="max-w-6xl mx-auto">
            {/* Features grid with improved mobile stacking */}
            <div className="grid gap-6 sm:gap-8 lg:grid-cols-2 mb-8">
              <div className="group bg-white/90 backdrop-blur-sm rounded-2xl p-6 sm:p-8 shadow-xl border border-gray-100 hover:shadow-2xl hover:scale-105 transition-all duration-300">
                <div className="flex items-center mb-6">
                  <span className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mr-4 group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Features</h2>
                </div>
                <ul className="space-y-4 text-gray-600" role="list">
                  <li className="flex items-start group/item">
                    <span className="w-3 h-3 bg-blue-500 rounded-full mr-3 mt-1 flex-shrink-0 group-hover/item:scale-125 transition-transform duration-200"></span>
                    <span className="leading-relaxed">Complete Pokemon Unbound experience with all features</span>
                  </li>
                  <li className="flex items-start group/item">
                    <span className="w-3 h-3 bg-purple-500 rounded-full mr-3 mt-1 flex-shrink-0 group-hover/item:scale-125 transition-transform duration-200"></span>
                    <span className="leading-relaxed">Auto-save functionality and save states support</span>
                  </li>
                  <li className="flex items-start group/item">
                    <span className="w-3 h-3 bg-pink-500 rounded-full mr-3 mt-1 flex-shrink-0 group-hover/item:scale-125 transition-transform duration-200"></span>
                    <span className="leading-relaxed">Original soundtrack and sound effects preserved</span>
                  </li>
                  <li className="flex items-start group/item">
                    <span className="w-3 h-3 bg-green-500 rounded-full mr-3 mt-1 flex-shrink-0 group-hover/item:scale-125 transition-transform duration-200"></span>
                    <span className="leading-relaxed">Optimized performance for smooth gameplay</span>
                  </li>
                </ul>
              </div>
              
              <div className="group bg-white/90 backdrop-blur-sm rounded-2xl p-6 sm:p-8 shadow-xl border border-gray-100 hover:shadow-2xl hover:scale-105 transition-all duration-300">
                <div className="flex items-center mb-6">
                  <span className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center mr-4 group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Getting Started</h2>
                </div>
                <ol className="space-y-4 text-gray-600" role="list">
                  <li className="flex items-start group/item">
                    <span className="w-7 h-7 bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5 flex-shrink-0 group-hover/item:scale-110 transition-transform duration-200">1</span>
                    <span className="leading-relaxed">Pokemon Unbound automatically loads when the emulator starts</span>
                  </li>
                  <li className="flex items-start group/item">
                    <span className="w-7 h-7 bg-gradient-to-br from-purple-500 to-pink-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5 flex-shrink-0 group-hover/item:scale-110 transition-transform duration-200">2</span>
                    <span className="leading-relaxed">Begin your adventure in the Borrius region immediately</span>
                  </li>
                  <li className="flex items-start group/item">
                    <span className="w-7 h-7 bg-gradient-to-br from-pink-500 to-orange-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5 flex-shrink-0 group-hover/item:scale-110 transition-transform duration-200">3</span>
                    <span className="leading-relaxed">Use the floating controls to pause, reset, or enter fullscreen</span>
                  </li>
                </ol>
              </div>
            </div>

            {/* Mobile-specific tips */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 border border-blue-200 sm:hidden mb-8">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path fillRule="evenodd" d="M7 2a1 1 0 00-.707 1.707L7 4.414v3.758a1 1 0 01-.293.707l-4 4C.817 14.769 2.156 18 4.828 18h10.343c2.673 0 4.012-3.231 2.122-5.121l-4-4A1 1 0 0113 8.172V4.414l.707-.707A1 1 0 0013 2H7zm2 6.172V4h2v4.172a3 3 0 00.879 2.12l1.027 1.028a4 4 0 00-2.171.102l-.47.156a4 4 0 01-2.53 0l-.563-.187a1.993 1.993 0 00-.106-.01H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-2">Mobile Gaming Tips</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Tap screen to show/hide controls</li>
                    <li>• Two-finger tap for fullscreen mode</li>
                    <li>• Drag & drop ROM files directly onto the screen</li>
                    <li>• Rotate device for optimal viewing</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* Enhanced footer with accessibility and privacy info */}
        <footer className="text-center px-4 pb-8" role="contentinfo">
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="inline-flex items-center space-x-3 bg-white/70 backdrop-blur-sm rounded-2xl px-6 py-4 border border-gray-200 shadow-lg">
              <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-900 text-sm">100% Private & Secure</p>
                <p className="text-xs text-gray-600">All processing happens locally in your browser</p>
              </div>
            </div>
            
            <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
              This emulator runs entirely in your browser using WebAssembly. No data is transmitted to external servers. 
              Compatible with modern browsers supporting ES6+ and WebGL.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
