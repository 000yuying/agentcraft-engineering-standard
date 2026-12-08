// 由啟動指令依序載入範例預設值與本機環境檔，作業系統環境變數優先。
function port(name) {
  const value = process.env[name];
  if (!/^[0-9]+$/.test(value ?? '') || Number(value) < 1 || Number(value) > 65535) {
    throw new Error(`${name} 必須是 1～65535 的整數。`);
  }
  return Number(value);
}
export const appPort = port('APP_PORT');
export const apiPort = port('API_PORT');
if (appPort === apiPort) throw new Error('APP_PORT 與 API_PORT 不可相同。');
export const appUrl = `http://127.0.0.1:${appPort}`;
export const apiUrl = `http://127.0.0.1:${apiPort}`;
export const local = {
  appPort, apiPort, appUrl, apiUrl,
  proxyTarget: apiUrl,
  allowedOrigins: [appUrl, `http://localhost:${appPort}`],
  csrfTrustedOrigins: [appUrl, `http://localhost:${appPort}`],
  baseURL: appUrl,
  devUrl: appUrl,
};
console.log(JSON.stringify(local));
