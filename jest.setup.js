/* eslint-disable no-undef */
jest.mock('react-native-linear-gradient', () => 'LinearGradient');
jest.mock('@react-native-async-storage/async-storage', () => {
  let store = {};
  return {
    __esModule: true,
    default: {
      setItem: jest.fn((key, value) => {
        store[key] = value;
        return Promise.resolve(null);
      }),
      getItem: jest.fn((key) => {
        return Promise.resolve(store[key] || null);
      }),
      removeItem: jest.fn((key) => {
        delete store[key];
        return Promise.resolve(null);
      }),
      clear: jest.fn(() => {
        store = {};
        return Promise.resolve(null);
      }),
      getAllKeys: jest.fn(() => {
        return Promise.resolve(Object.keys(store));
      }),
    },
  };
});
jest.mock('./src/presentation/components/common/ParticleBackground', () => ({
  ParticleBackground: () => null,
}));
