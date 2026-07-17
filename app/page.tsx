import DashboardClient from "./dashboard-client";
import { chatGPTSignInPath, getChatGPTUser } from "./chatgpt-auth";

export const dynamic = "force-dynamic";

export default async function Home() {
  const authenticated = await getChatGPTUser();
  const user = authenticated ?? (process.env.NODE_ENV !== "production"
    ? { displayName: "本地管理员", email: "local-admin@yuejia.cn", fullName: "本地管理员" }
    : null);

  if (!user) {
    return <main className="signin-page"><div><span className="brand-mark">悦</span><h1>悦家到家运营管理中心</h1><p>请使用已获授权的账户登录后继续。</p><a href={chatGPTSignInPath("/")}>登录管理中心</a></div></main>;
  }

  return <DashboardClient adminUser={{ displayName: user.displayName, email: user.email }} />;
}
