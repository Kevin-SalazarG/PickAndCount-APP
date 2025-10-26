/**
 * Configuración de la API
 *
 * Cambia la URL según donde esté corriendo tu backend:
 * - Desarrollo local: 'http://localhost:8000'
 * - Máquina en red: 'http://192.168.X.X:8000' (usa tu IP real)
 * - Android emulador: 'http://10.0.2.2:8000'
 * - iOS emulador: 'http://localhost:8000'
 */

export const API_CONFIG = {
  // Cambia esta URL a tu servidor backend
  BASE_URL: 'http://10.22.126.249:8000',

  // Endpoints
  ENDPOINTS: {
    SPEECH_TO_TEXT: '/api/speech-to-text',
    TEXT_TO_SPEECH: '/api/text-to-speech',
    GENERATE_IMAGE: '/generate-image/',
    HEALTH: '/api/health',
    TEST_IMAGE: '/api/test-image-generation',
  },
};

/**
 * Obtiene la URL completa del endpoint
 */
export const getApiUrl = (endpoint: keyof typeof API_CONFIG.ENDPOINTS): string => {
  return `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS[endpoint]}`;
};
