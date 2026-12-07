// Compartido por app.config.js y las pruebas: no contiene secretos ni hace peticiones.
function buildTarget(env) {
  const target = env.APP_BUILD_TARGET || 'development';
  if (!['development', 'emulator', 'lan', 'preview', 'production'].includes(target)) throw new Error('APP_BUILD_TARGET inválido');
  for (const key of Object.keys(env)) {
    if (/^EXPO_PUBLIC_.*(PASSWORD|SECRET|TOKEN|PRIVATE|API_KEY|DB_PASSWORD)/i.test(key) && env[key])
      throw new Error('No se permiten secretos en variables EXPO_PUBLIC_*');
  }
  const apiUrl = (env.EXPO_PUBLIC_API_URL || (['development','emulator'].includes(target) ? 'http://10.0.2.2:8080/api' : '')).trim().replace(/\/+$/,'');
  let url;
  try { url = new URL(apiUrl); } catch { throw new Error('Definí EXPO_PUBLIC_API_URL antes de compilar'); }
  if (!['http:','https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash || !url.pathname.endsWith('/api'))
    throw new Error('La URL debe terminar en /api y no llevar credenciales, consultas ni fragmentos');
  if (target === 'preview' || target === 'production') {
    const host=url.hostname.toLowerCase();
    if (url.protocol !== 'https:' || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')
      || host === '[::1]' || /^\d+\.\d+\.\d+\.\d+$/.test(host) || host.startsWith('[') || !host.includes('.')
      || host.endsWith('.example') || host.endsWith('.test') || host === 'example.com' || host.endsWith('.example.com'))
      throw new Error('Preview/producción requieren el dominio HTTPS real del backend, no una IP local ni un ejemplo');
  }
  if (target === 'emulator' && url.hostname !== '10.0.2.2') throw new Error('El perfil emulator está reservado a 10.0.2.2');
  if (target === 'lan') {
    const host = url.hostname;
    const octets = host.split('.').map(Number);
    const privateIpv4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(host)
      && octets.every(n => n >= 0 && n <= 255)
      && (octets[0] === 10 || (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31)
        || (octets[0] === 192 && octets[1] === 168));
    if (!privateIpv4 || host === '10.0.2.2' || host === '10.0.3.2')
      throw new Error('LAN requiere la IPv4 privada de la PC en tu red, no localhost, emulador ni Internet');
  }
  return { target, apiUrl, local: ['development', 'emulator', 'lan'].includes(target) };
}
module.exports = { buildTarget };
