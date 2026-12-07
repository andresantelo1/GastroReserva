const { buildTarget } = require('./config/build-target.cjs');
module.exports = ({ config }) => {
  const { target, apiUrl, local } = buildTarget(process.env);
  return {
    ...config,
    name: target === 'lan' ? 'GastroReserva Wi-Fi' : config.name,
    android: {
      ...config.android,
      package: ['emulator', 'lan'].includes(target) ? 'com.andresantelo1.gastroreserva.mobile.demo' : config.android.package,
      blockedPermissions: [
        ...(config.android.blockedPermissions || []),
        'android.permission.RECORD_AUDIO', 'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE', 'android.permission.READ_MEDIA_IMAGES', 'android.permission.READ_MEDIA_VIDEO',
      ],
    },
    extra: { ...config.extra, buildTarget: target, apiUrl },
    plugins: [
      ...(config.plugins || []).filter(p => (Array.isArray(p) ? p[0] : p) !== 'expo-build-properties'),
      ['expo-build-properties', { android: { usesCleartextTraffic: local } }],
    ],
  };
};
