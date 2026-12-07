import { createRequire } from 'node:module';
import { afterEach, describe, expect, it, vi } from 'vitest';
const require=createRequire(import.meta.url);
const {buildTarget}=require('../config/build-target.cjs');
const eas=require('../eas.json');
const app=require('../app.json');
afterEach(() => vi.unstubAllEnvs());
describe('Guía 15: configuración de entrega',()=>{
  it('APK de prueba y AAB de tienda separados',()=>{expect(eas.build.preview.android.buildType).toBe('apk');expect(eas.build.production.android.buildType).toBe('app-bundle');});
  it('identificador Android explícito',()=>expect(app.expo.android.package).toBe('com.andresantelo1.gastroreserva.mobile'));
  it('desarrollo mantiene URL del emulador',()=>expect(buildTarget({})).toMatchObject({apiUrl:'http://10.0.2.2:8080/api',local:true}));
  it('emulador se distingue de producción',()=>expect(buildTarget(eas.build['preview-emulator'].env).local).toBe(true));
  it.each(['preview','production'])('%s requiere configuración del servidor',target=>expect(()=>buildTarget({APP_BUILD_TARGET:target})).toThrow());
  it.each(['http://servidor.tld/api','https://localhost/api','https://10.0.2.2/api','https://192.168.1.1/api','https://example.com/api','https://usuario:clave@servidor.tld/api','https://servidor.tld/api?token=1'])('rechaza URL de entrega inválida %s',url=>expect(()=>buildTarget({APP_BUILD_TARGET:'production',EXPO_PUBLIC_API_URL:url})).toThrow());
  it('permite configurar dominio HTTPS, sin afirmar que existe o responde',()=>expect(buildTarget({APP_BUILD_TARGET:'production',EXPO_PUBLIC_API_URL:'https://api.gastroreserva.edu.bo/api/'})).toMatchObject({local:false,apiUrl:'https://api.gastroreserva.edu.bo/api'}));
  it('rechaza secreto EXPO_PUBLIC',()=>expect(()=>buildTarget({EXPO_PUBLIC_JWT_SECRET:'no-real-secret'})).toThrow(/secretos/));
  it('configuración conserva plugins previos y bloquea micrófono',()=>{
    const config=require('../app.config.js')({config:app.expo});
    expect(config.plugins).toContain('expo-sqlite'); expect(config.plugins).toContain('expo-secure-store');
    expect(config.android.blockedPermissions).toContain('android.permission.RECORD_AUDIO');
    expect(config.extra.eas.projectId).toBe('4b257628-e304-4937-af76-bd3969cb5f26');
    expect(config.owner).toBe('aantelos-team');
    expect(config.slug).toBe('andres-antelo');
    expect(config.name).toBe('GastroReserva Mobile');
  });
});

describe('APK Wi-Fi local separada de entrega HTTPS', () => {
  it('tiene perfil APK con URL explícita, sin cambiar el emulador', () => {
    expect(eas.build['preview-lan'].android.buildType).toBe('apk');
    expect(buildTarget(eas.build['preview-lan'].env)).toMatchObject({target:'lan',local:true,apiUrl:'http://192.168.0.143:8080/api'});
    expect(buildTarget(eas.build['preview-emulator'].env).apiUrl).toBe('http://10.0.2.2:8080/api');
  });
  it('LAN no usa el emulador silenciosamente si falta la URL', () => {
    expect(() => buildTarget({APP_BUILD_TARGET:'lan'})).toThrow(/EXPO_PUBLIC_API_URL/);
  });
  it.each(['192.168.0.143','10.1.2.3','172.16.0.2','172.31.255.2'])('acepta IPv4 privada %s', host => {
    expect(buildTarget({APP_BUILD_TARGET:'lan',EXPO_PUBLIC_API_URL:`http://${host}:8080/api/`})).toMatchObject({local:true,apiUrl:`http://${host}:8080/api`});
  });
  it.each(['localhost','127.0.0.1','10.0.2.2','10.0.3.2','172.15.0.1','172.32.0.1','192.169.0.1','169.254.1.2','8.8.8.8','[::1]','servidor.tld'])('rechaza destino LAN incorrecto %s', host => {
    expect(() => buildTarget({APP_BUILD_TARGET:'lan',EXPO_PUBLIC_API_URL:`http://${host}:8080/api`})).toThrow(/LAN/);
  });
  it.each(['http://usuario:clave@192.168.0.143:8080/api','http://192.168.0.143:8080/api?token=1','ftp://192.168.0.143/api'])('rechaza credenciales/protocolo en %s', url => {
    expect(() => buildTarget({APP_BUILD_TARGET:'lan',EXPO_PUBLIC_API_URL:url})).toThrow();
  });
  it('LAN no permite secretos públicos', () => {
    expect(() => buildTarget({...eas.build['preview-lan'].env,EXPO_PUBLIC_TOKEN:'ficticio'})).toThrow(/secretos/);
  });
  it.each(['preview','production'])('HTTP privado sigue prohibido en %s', target => {
    expect(() => buildTarget({APP_BUILD_TARGET:target,EXPO_PUBLIC_API_URL:'http://192.168.0.143:8080/api'})).toThrow(/HTTPS/);
  });
  it('marca el APK Wi-Fi como demo, conserva ID de Expo y habilita HTTP sólo ahí', () => {
    vi.stubEnv('APP_BUILD_TARGET','lan'); vi.stubEnv('EXPO_PUBLIC_API_URL','http://192.168.0.143:8080/api');
    const config=require('../app.config.js')({config:app.expo});
    expect(config.name).toBe('GastroReserva Wi-Fi');
    expect(config.android.package).toBe('com.andresantelo1.gastroreserva.mobile.demo');
    expect(config.extra.apiUrl).toBe('http://192.168.0.143:8080/api');
    expect(config.extra.eas.projectId).toBe(app.expo.extra.eas.projectId);
    expect(config.plugins).toContainEqual(['expo-build-properties',{android:{usesCleartextTraffic:true}}]);
    expect(config.plugins).toContain('expo-secure-store');
  });
  it('producción conserva nombre/package y HTTP deshabilitado', () => {
    vi.stubEnv('APP_BUILD_TARGET','production'); vi.stubEnv('EXPO_PUBLIC_API_URL','https://api.gastroreserva.edu.bo/api');
    const config=require('../app.config.js')({config:app.expo});
    expect(config.android.package).toBe(app.expo.android.package);
    expect(config.name).toBe('GastroReserva Mobile');
    expect(config.plugins).toContainEqual(['expo-build-properties',{android:{usesCleartextTraffic:false}}]);
  });
});
