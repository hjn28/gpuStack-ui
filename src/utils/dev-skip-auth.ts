// 仅本地开发使用的"跳过登录"开关。
// 开启条件（三者同时满足）：
//   1. 非生产构建
//   2. 环境变量 UMI_APP_DEV_SKIP_AUTH === 'true'
//   3. 当前页面 host 为本机（localhost / 127.0.0.1 / ::1）
// 任何一条不满足即返回 false，生产包内该函数恒为 false。

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

const isLocalHost = (): boolean => {
  if (typeof window === 'undefined') return false;
  return LOCAL_HOSTS.has(window.location.hostname);
};

export const isDevSkipAuthEnabled = (): boolean => {
  if (process.env.NODE_ENV === 'production') return false;
  if (process.env.UMI_APP_DEV_SKIP_AUTH !== 'true') return false;
  if (!isLocalHost()) return false;

  // 首次启用时打一条醒目日志，避免忘记自己开着开关
  if (typeof window !== 'undefined' && !(window as any).__devSkipAuthWarned__) {
    (window as any).__devSkipAuthWarned__ = true;
    // eslint-disable-next-line no-console
    console.warn(
      '[dev-skip-auth] 已跳过登录，仅限本地开发使用；' +
        '移除 .env.local 中的 UMI_APP_DEV_SKIP_AUTH 或改为 false 即恢复。'
    );
  }
  return true;
};

// 按 Global.UserInfo 实际字段补全；缺字段用 unknown 兜底，避免类型报错
export const DEV_SKIP_AUTH_USER = {
  id: 0,
  username: 'local-debug',
  is_admin: true,
  is_active: true,
} as unknown as Global.UserInfo;

// 按 src/access.ts 实际读取的字段补全，默认全部放行
export const DEV_SKIP_AUTH_ACCESS_FLAGS: Record<string, any> = {
  hasKubernetesCluster: true,
  hasResourceEvents: true,
  // canSeeAdmin: true,
  // canSeeDashboard: true,
};