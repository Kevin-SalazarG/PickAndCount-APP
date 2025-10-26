export const lightColors = {
  primary: '#4A90E2',
  secondary: '#6C757D',
  success: '#4CAF50',
  warning: '#FFA500',
  danger: '#DC3545',
  info: '#17A2B8',

  background: '#F5F5F5',
  surface: '#FFFFFF',
  
  text: {
    primary: '#333333',
    secondary: '#666666',
    light: '#999999',
    white: '#FFFFFF',
  },

  border: {
    light: '#E0E0E0',
    medium: '#CCCCCC',
    dark: '#999999',
  },

  status: {
    pending: '#FFA500',
    inProgress: '#4A90E2',
    delivered: '#4CAF50',
  },

  shadow: '#000000',
};

export const darkColors = {
  primary: '#5BA3F5',
  secondary: '#8B939C',
  success: '#66BB6A',
  warning: '#FFB84D',
  danger: '#EF5350',
  info: '#29B6F6',

  background: '#121212',
  surface: '#1E1E1E',
  
  text: {
    primary: '#FFFFFF',
    secondary: '#B0B0B0',
    light: '#808080',
    white: '#FFFFFF',
  },

  border: {
    light: '#2C2C2C',
    medium: '#404040',
    dark: '#666666',
  },

  status: {
    pending: '#FFB84D',
    inProgress: '#5BA3F5',
    delivered: '#66BB6A',
  },

  shadow: '#000000',
};

export type ColorScheme = typeof lightColors;