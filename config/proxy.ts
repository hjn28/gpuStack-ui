const proxyTableList = [
  'cli',
  'v1',
  'v2',
  'auth',
  'v1-openai',
  'version',
  'proxy',
  'update',
  'grafana',
  'renda-base-data',
  // backend-served static assets (e.g. cache-provider catalog icons under
  // /static/catalog_icons); without this the dev server 404s them
  'static'
];

// @ts-ingore
export default function createProxyTable(
  target?: string,
  rendaBaseDataTarget?: string
) {
  const proxyTable = proxyTableList.reduce(
    (obj: Record<string, object>, api) => {
      const newTarget =
        api === 'renda-base-data'
          ? rendaBaseDataTarget || 'http://172.16.125.24:8586'
          : target || 'http://localhost';
      obj[`/${api}`] = {
        target: newTarget,
        changeOrigin: true,
        secure: false,
        ws: true,
        log: 'debug',
        pathRewrite: (pth: string) => pth.replace(`/^/${api}`, `/${api}`),
        headers: {
          origin: newTarget,
          Connection: 'keep-alive'
        }
      };
      return obj;
    },
    {}
  );

  return proxyTable;
}
