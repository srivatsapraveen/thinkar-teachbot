/**
 * ============================================================================
 * AZURE TEXT-TO-SPEECH KANNADA HELPER
 * ============================================================================
 * 
 * This script handles dynamically loading the Azure Speech SDK, configuring
 * credentials with fallback options, and playing Kannada Neural TTS.
 */

// Global configuration fallbacks
const GLOBAL_AZURE_DEFAULTS = {
  key: "YOUR_DEFAULT_AZURE_SPEECH_KEY",      // Replace with your default key
  region: "YOUR_DEFAULT_AZURE_REGION"       // Replace with your default region (e.g., "centralindia")
};

/**
 * 1. SDK LOADER
 * Ensures the Azure Speech SDK is loaded into the browser context.
 * @returns {Promise<Object>} Resolves with the window.SpeechSDK object.
 */
function ensureAzureSDK() {
  return new Promise((resolve, reject) => {
    if (window.SpeechSDK) {
      resolve(window.SpeechSDK);
      return;
    }

    console.log("Loading Azure Speech SDK from CDN...");
    const script = document.createElement("script");
    script.src = "https://unpkg.com/microsoft-cognitiveservices-speech-sdk@src/distrib/browser/microsoft.cognitiveservices.speech.sdk.bundle-min.js";
    script.onload = () => {
      console.log("Azure Speech SDK loaded successfully.");
      resolve(window.SpeechSDK);
    };
    script.onerror = (err) => {
      reject(new Error("Failed to load Azure Speech SDK from CDN: " + err.message));
    };
    document.head.appendChild(script);
  });
}

/**
 * 2. CONFIGURATION & SYNTHESIS FUNCTION
 * Synthesizes Kannada text to speech using either provided or default credentials.
 * 
 * @param {string} text - The Kannada text to be spoken.
 * @param {Object} [customConfig] - Optional runtime overrides.
 * @param {string} [customConfig.key] - Custom Azure Speech API Key.
 * @param {string} [customConfig.region] - Custom Azure Service Region.
 */
async function speakKannadaAzure(text, customConfig = {}) {
  try {
    // Ensure SDK is present before proceeding
    const SpeechSDK = await ensureAzureSDK();

    // Resolve credentials (Runtime config -> Global config -> Empty fallback)
    const apiKey = customConfig.key || GLOBAL_AZURE_DEFAULTS.key;
    const apiRegion = customConfig.region || GLOBAL_AZURE_DEFAULTS.region;

    // Validate credentials
    if (!apiKey || apiKey.startsWith("YOUR_DEFAULT") || !apiRegion || apiRegion.startsWith("YOUR_DEFAULT")) {
      throw new Error("Azure Speech credentials are missing or invalid. Please update your keys.");
    }

    // Initialize SpeechConfig
    const speechConfig = SpeechSDK.SpeechConfig.fromSubscription(apiKey, apiRegion);
    
    // Set Kannada Locale and Voice
    speechConfig.speechSynthesisLanguage = "kn-IN"; 
    speechConfig.speechSynthesisVoiceName = "kn-IN-SapnaNeural"; // Alternative: "kn-IN-GaganNeural"

    // Set up standard browser speaker output
    const audioConfig = SpeechSDK.AudioConfig.fromDefaultSpeakerOutput();
    const synthesizer = new SpeechSDK.SpeechSynthesizer(speechConfig, audioConfig);

    console.log(`Starting synthesis for: "${text}"`);

    // Execute synthesis asynchronously wrapped in a clean Promise
    return new Promise((resolve, reject) => {
      synthesizer.speakTextAsync(
        text,
        (result) => {
          if (result.reason === SpeechSDK.ResultReason.SynthesizingAudioCompleted) {
            console.log("Speech synthesis completed successfully.");
            resolve(result);
          } else {
            const errorMsg = `Speech synthesis canceled/failed. Details: ${result.errorDetails}`;
            reject(new Error(errorMsg));
          }
          synthesizer.close();
        },
        (err) => {
          synthesizer.close();
          reject(err);
        }
      );
    });

  } catch (error) {
    console.error("Error in speakKannadaAzure:", error.message);
  }
}

/**
 * ============================================================================
 * 3. CALLING / EXECUTION EXAMPLES
 * ============================================================================
 * You can wrap these inside button click listeners or page lifecycle hooks.
 */

// Example Text (Kannada: "Hello, welcome to our application.")
const sampleText = "ನಮಸ್ಕಾರ, ನಮ್ಮ ಅಪ್ಲಿಕೇಶನ್‌ಗೆ ನಿಮಗೆ ಸುಸ್ವಾಗತ.";

/**
 * Execution Option A:
 * Uses the default hardcoded credentials at the top of the file.
 */
function runWithDefaults() {
  speakKannadaAzure(sampleText);
}

/**
 * Execution Option B:
 * Explicitly passes dynamic parameters (e.g., read from an admin input panel or environment).
 */
function runWithDynamicCredentials() {
  const userKey = "abc123yourkeyhere"; 
  const userRegion = "centralindia";

  speakKannadaAzure(sampleText, {
    key: userKey,
    region: userRegion
  });
}