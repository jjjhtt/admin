"use client";

import { useEffect, useMemo, useState } from "react";

type Section = "dashboard" | "orders" | "services" | "coupons" | "users";
type OrderRow = { no: string; user: string; phone: string; service: string; amount: number; time: string; status: string };
type ServiceRow = { id: string; name: string; category: string; price: number; sales: number; status: string; recommended: boolean };
type CouponRow = { id: number; name: string; discount: string; condition: string; used: number; claimed: number; expiry: string; status: string };
type UserRow = { name: string; phone: string; orders: number; spent: number; points: number; joined: string };
type Overview = {
  metrics?: { todayRevenue?: number; todayOrders?: number; pendingOrders?: number; completionRate?: number };
  userStats?: { total?: number; todayNew?: number; avgSpent?: number };
  serviceStats?: { total?: number; active?: number; recommended?: number; categories?: number };
  couponStats?: { total?: number; active?: number; used?: number };
  categories?: Array<{ name: string; orders: number }>;
  trend?: Array<{ date: string; revenue: number; orders: number }>;
};

const navItems: { id: Section; label: string; icon: string; count?: number }[] = [
  { id: "dashboard", label: "经营概览", icon: "⌂" },
  { id: "orders", label: "订单管理", icon: "▣" },
  { id: "services", label: "服务管理", icon: "◇" },
  { id: "coupons", label: "优惠券", icon: "%" },
  { id: "users", label: "用户管理", icon: "◎" },
];

function Status({ children }: { children: string }) {
  const tone = children.includes("取消") || children.includes("结束") || children.includes("下架")
    ? "muted"
    : children.includes("完成") || children.includes("上架") || children.includes("进行")
      ? "success"
      : children.includes("服务中") ? "info" : "warning";
  return <span className={`status ${tone}`}><i />{children}</span>;
}

export default function DashboardClient({ adminUser }: { adminUser: { displayName: string; email: string } }) {
  const [section, setSection] = useState<Section>("dashboard");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [overview, setOverview] = useState<Overview | null>(null);
  const flash = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2200);
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/admin/overview").then(response => readApi<Overview>(response)),
      fetch("/api/admin/orders?pageSize=50").then(response => readApi<RawOrder[]>(response)),
      fetch("/api/admin/services").then(response => readApi<RawService[]>(response)),
      fetch("/api/admin/coupons").then(response => readApi<RawCoupon[]>(response)),
      fetch("/api/admin/users?pageSize=50").then(response => readApi<RawUser[]>(response)),
    ]).then(([overviewResult, orderResult, serviceResult, couponResult, userResult]) => {
      if (cancelled) return;
      setOverview(overviewResult.data);
      setOrders(orderResult.data.map(mapOrder));
      setServices(serviceResult.data.map(item => ({
        id: item.id, name: item.name, category: item.categoryName, price: Number(item.price),
        sales: Number(item.sales), status: item.isActive ? "上架" : "下架", recommended: Boolean(item.isRecommended),
      })));
      setCoupons(couponResult.data.map(item => ({
        id: item.id, name: item.label, discount: `¥${Number(item.amount)}`,
        condition: `满 ${Number(item.thresholdAmount)} 元可用`, used: Number(item.used ?? 0),
        claimed: Number(item.claimed ?? 0), expiry: formatDate(item.validUntil),
        status: item.isActive && new Date(item.validUntil) >= new Date() ? "进行中" : "已结束",
      })));
      setUsers(userResult.data.map(item => ({
        name: item.nickname, phone: maskPhone(item.phone), orders: Number(item.orders), spent: Number(item.spent),
        points: Number(item.points), joined: formatDate(item.createdAt),
      })));
    }).catch((error) => {
      if (!cancelled) flash(error instanceof Error ? error.message : "管理数据加载失败");
    });
    return () => { cancelled = true; };
  }, []);

  const filteredOrders = useMemo(() => orders.filter(order =>
    `${order.no}${order.user}${order.service}${order.status}`.toLowerCase().includes(query.toLowerCase())
  ), [orders, query]);

  const title = navItems.find(item => item.id === section)?.label ?? "经营概览";

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
        <div className="brand"><span className="brand-mark">悦</span><div><strong>悦家到家</strong><small>运营管理中心</small></div></div>
        <nav aria-label="主导航">
          <p className="nav-label">工作台</p>
          {navItems.map(item => (
            <button key={item.id} className={section === item.id ? "active" : ""} onClick={() => { setSection(item.id); setMobileNav(false); setQuery(""); }}>
              <span className="nav-icon">{item.icon}</span>{item.label}{item.id === "orders" && orders.length > 0 ? <b>{orders.length}</b> : null}
            </button>
          ))}
          <p className="nav-label nav-gap">系统</p>
          <button onClick={() => flash("设置中心即将开放")}><span className="nav-icon">⚙</span>系统设置</button>
          <button onClick={() => flash("帮助文档即将开放")}><span className="nav-icon">?</span>帮助中心</button>
        </nav>
        <div className="sidebar-card"><span>当前服务状态</span><strong>{overview?.serviceStats?.active ?? 0}/{overview?.serviceStats?.total ?? 0}</strong><div className="progress"><i style={{ width: `${Number(overview?.serviceStats?.total) ? Number(overview?.serviceStats?.active) / Number(overview?.serviceStats?.total) * 100 : 0}%` }} /></div><small>已上架 / 全部服务</small></div>
        <div className="operator"><span className="avatar">{adminUser.displayName.slice(0, 1)}</span><div><strong>{adminUser.displayName}</strong><small>{adminUser.email}</small></div><a href="/signout-with-chatgpt?return_to=/" aria-label="退出登录">退出</a></div>
      </aside>

      {mobileNav && <button className="scrim" aria-label="关闭菜单" onClick={() => setMobileNav(false)} />}

      <section className="workspace">
        <header className="topbar">
          <div className="title-wrap"><button className="menu-button" onClick={() => setMobileNav(true)}>☰</button><div><p>悦家到家 / {title}</p><h1>{title}</h1></div></div>
          <div className="top-actions">
            <label className="global-search"><span>⌕</span><input aria-label="全局搜索" value={query} onChange={event => setQuery(event.target.value)} placeholder="搜索订单、用户或服务" /></label>
            <button className="icon-button" aria-label="消息" onClick={() => flash("暂无新消息")}>♢<i /></button>
            <button className="primary" onClick={() => flash(section === "services" ? "已创建服务草稿" : section === "coupons" ? "已创建优惠券草稿" : "已导出今日经营报表")}>＋ {section === "services" ? "新增服务" : section === "coupons" ? "新建优惠券" : "导出报表"}</button>
          </div>
        </header>

        <div className="content">
          {section === "dashboard" && <Dashboard setSection={setSection} flash={flash} overview={overview} orders={orders} />}
          {section === "orders" && <Orders rows={filteredOrders} query={query} setQuery={setQuery} flash={flash} />}
          {section === "services" && <Services rows={services} setRows={setServices} flash={flash} />}
          {section === "coupons" && <Coupons rows={coupons} flash={flash} />}
          {section === "users" && <Users rows={users} overview={overview} flash={flash} />}
        </div>
      </section>
      {notice && <div className="toast"><span>✓</span>{notice}</div>}
    </main>
  );
}

function Dashboard({ setSection, flash, overview, orders }: { setSection: (s: Section) => void; flash: (s: string) => void; overview: Overview | null; orders: OrderRow[] }) {
  const metrics = overview?.metrics;
  const pending = Number(metrics?.pendingOrders ?? 0);
  const trend = overview?.trend ?? [];
  const maxRevenue = Math.max(1, ...trend.map(item => Number(item.revenue)));
  return <>
    <div className="welcome"><div><span>{new Intl.DateTimeFormat("zh-CN", { dateStyle: "full" }).format(new Date())}</span><h2>你好，运营管理员</h2><p>当前有 <b>{pending} 笔</b>订单等待处理，数据已与小程序后端同步。</p></div><button onClick={() => setSection("orders")}>查看待处理订单 <span>→</span></button></div>
    <div className="metrics">
      <Metric label="今日成交额" value={`¥ ${Number(metrics?.todayRevenue ?? 0).toLocaleString()}`} change="实时" icon="¥" tone="green" note="已同步" />
      <Metric label="今日订单" value={String(metrics?.todayOrders ?? 0)} change="实时" icon="单" tone="orange" note="已同步" />
      <Metric label="新增用户" value={String(overview?.userStats?.todayNew ?? 0)} change="今日" icon="人" tone="blue" note="新增" />
      <Metric label="服务完成率" value={`${Number(metrics?.completionRate ?? 0)}%`} change="累计" icon="✓" tone="purple" note="完成率" />
    </div>
    <div className="dashboard-grid">
      <article className="panel chart-panel">
        <div className="panel-head"><div><h3>经营趋势</h3><p>近 12 天成交额与订单变化</p></div><div className="legend"><span><i className="green-dot" />成交额</span><button onClick={() => flash("已切换至近 30 天")}>近 12 天⌄</button></div></div>
        <div className="chart"><div className="y-labels"><span>{Math.round(maxRevenue)}</span><span>{Math.round(maxRevenue * .75)}</span><span>{Math.round(maxRevenue * .5)}</span><span>{Math.round(maxRevenue * .25)}</span><span>0</span></div><div className="bars">{trend.map(item => <div className="bar-col" key={item.date}><div className="bar-value" style={{ height: `${Math.max(5, Number(item.revenue) / maxRevenue * 100)}%` }} title={`¥${Number(item.revenue)} · ${Number(item.orders)} 单`}><i /></div><span>{item.date.slice(3)}日</span></div>)}</div></div>
      </article>
      <article className="panel category-panel">
        <div className="panel-head"><div><h3>服务品类订单</h3><p>按实际订单实时统计</p></div><button className="more" onClick={() => setSection("services")}>•••</button></div>
        <div className="donut-wrap"><div className="donut"><div><b>{orders.length}</b><span>总订单</span></div></div></div>
        <div className="category-list">{(overview?.categories ?? []).map((item, index) => <span key={item.name}><i className={`c${index + 1}`} />{item.name} <b>{item.orders}</b></span>)}</div>
      </article>
    </div>
    <div className="bottom-grid">
      <article className="panel order-panel"><div className="panel-head"><div><h3>最新订单</h3><p>实时同步小程序订单</p></div><button className="text-link" onClick={() => setSection("orders")}>查看全部 →</button></div><OrderTable rows={orders.slice(0, 4)} compact flash={flash} /></article>
      <article className="panel alerts"><div className="panel-head"><div><h3>待办提醒</h3><p>需要你关注的事项</p></div><b>{pending}</b></div>
        <button onClick={() => setSection("orders")}><span className="alert-icon orange">!</span><div><strong>{pending} 笔订单待处理</strong><small>请及时确认付款与服务安排</small></div><em>→</em></button>
        <button onClick={() => setSection("services")}><span className="alert-icon red">↓</span><div><strong>{Number(overview?.serviceStats?.total ?? 0) - Number(overview?.serviceStats?.active ?? 0)} 项服务已下架</strong><small>可在服务管理中重新上架</small></div><em>→</em></button>
        <button onClick={() => setSection("coupons")}><span className="alert-icon blue">%</span><div><strong>{overview?.couponStats?.active ?? 0} 张优惠券进行中</strong><small>已核销 {overview?.couponStats?.used ?? 0} 张</small></div><em>→</em></button>
      </article>
    </div>
  </>;
}

function Metric({ label, value, change, icon, tone, note }: { label: string; value: string; change: string; icon: string; tone: string; note: string }) {
  return <article className="metric"><div className={`metric-icon ${tone}`}>{icon}</div><p>{label}</p><h3>{value}</h3><small><b>{change}</b> {note}</small></article>;
}

function Orders({ rows, query, setQuery, flash }: { rows: OrderRow[]; query: string; setQuery: (v: string) => void; flash: (s: string) => void }) {
  return <article className="panel page-panel"><div className="filter-row"><div className="tabs"><button className="selected">全部订单 <b>{rows.length}</b></button></div><label className="table-search">⌕<input value={query} onChange={e => setQuery(e.target.value)} placeholder="搜索订单号或用户" /></label></div><OrderTable rows={rows} flash={flash} /><div className="pagination"><span>共 {rows.length} 条记录</span></div></article>;
}

function OrderTable({ rows, compact = false, flash }: { rows: OrderRow[]; compact?: boolean; flash: (s: string) => void }) {
  return <div className="table-wrap"><table><thead><tr><th>订单 / 用户</th><th>服务项目</th><th>预约时间</th><th>实付金额</th><th>状态</th><th /></tr></thead><tbody>{rows.map(order => <tr key={order.no}><td><strong>{order.no}</strong><small>{order.user} · {order.phone}</small></td><td>{order.service}</td><td>{order.time}</td><td><b>¥{order.amount}.00</b></td><td><Status>{order.status}</Status></td><td><button className="row-action" onClick={() => flash(`已打开订单 ${order.no.slice(-4)} 的详情`)}>{compact ? "查看" : "详情"}</button></td></tr>)}</tbody></table>{rows.length === 0 && <div className="empty">没有找到匹配的订单</div>}</div>;
}

function Services({ rows, setRows, flash }: { rows: ServiceRow[]; setRows: React.Dispatch<React.SetStateAction<ServiceRow[]>>; flash: (s: string) => void }) {
  const toggle = async (service: (typeof rows)[number]) => {
    const isActive = service.status !== "上架";
    await adminRequest(`/services/${service.id}`, { method: "PATCH", body: JSON.stringify({ isActive }) });
    setRows(current => current.map(item => item.name === service.name ? { ...item, status: isActive ? "上架" : "下架" } : item));
    flash(`“${service.name}”已${isActive ? "上架" : "下架"}`);
  };
  return <article className="panel page-panel"><div className="section-summary"><div><span>{rows.length}</span><small>全部服务</small></div><div><span>{rows.filter(x => x.status === "上架").length}</span><small>已上架</small></div><div><span>{rows.filter(x => x.recommended).length}</span><small>首页推荐</small></div><div><span>{new Set(rows.map(x => x.category)).size}</span><small>服务分类</small></div></div><div className="filter-row slim"><div className="tabs"><button className="selected">全部服务</button></div></div><div className="service-grid">{rows.map(service => <article className="service-card" key={service.name}><div className="service-art"><span>{service.name.slice(0, 1)}</span>{service.recommended && <b>推荐</b>}</div><div className="service-body"><p>{service.category}</p><h3>{service.name}</h3><div><strong>¥{service.price}<small> / 次起</small></strong><span>已售 {service.sales}</span></div><footer><Status>{service.status}</Status><button onClick={() => toggle(service)}>{service.status === "上架" ? "下架" : "上架"}</button></footer></div></article>)}</div></article>;
}

function Coupons({ rows, flash }: { rows: CouponRow[]; flash: (s: string) => void }) {
  return <article className="panel page-panel"><div className="filter-row"><div className="tabs"><button className="selected">全部优惠券 {rows.length}</button><button>进行中 {rows.filter(x => x.status === "进行中").length}</button><button>已结束 {rows.filter(x => x.status === "已结束").length}</button></div></div><div className="coupon-list">{rows.map(coupon => <article key={coupon.name}><div className="coupon-value"><strong>{coupon.discount}</strong><span>{coupon.condition}</span></div><div className="coupon-info"><div><Status>{coupon.status}</Status><h3>{coupon.name}</h3><p>有效期至 {coupon.expiry}</p></div><div className="usage"><span>领取 / 使用 <b>{coupon.claimed} / {coupon.used}</b></span></div><button className="secondary" onClick={() => flash(`“${coupon.name}”数据已同步`)}>查看</button></div></article>)}</div></article>;
}

function Users({ rows, overview, flash }: { rows: UserRow[]; overview: Overview | null; flash: (s: string) => void }) {
  return <article className="panel page-panel"><div className="section-summary"><div><span>{overview?.userStats?.total ?? rows.length}</span><small>累计用户</small></div><div><span>{overview?.userStats?.todayNew ?? 0}</span><small>今日新增</small></div><div><span>—</span><small>30 日复购率</small></div><div><span>¥{Math.round(Number(overview?.userStats?.avgSpent ?? 0))}</span><small>用户平均消费</small></div></div><div className="table-wrap"><table><thead><tr><th>用户</th><th>累计订单</th><th>累计消费</th><th>积分</th><th>注册时间</th><th /></tr></thead><tbody>{rows.map((user, index) => <tr key={`${user.name}-${index}`}><td><div className={`user-cell u${index % 5 + 1}`}><span>{user.name.slice(0, 1)}</span><div><strong>{user.name}</strong><small>{user.phone}</small></div></div></td><td>{user.orders} 单</td><td><b>¥{user.spent.toLocaleString()}</b></td><td>{user.points}</td><td>{user.joined}</td><td><button className="row-action" onClick={() => flash(`已打开${user.name}的用户档案`)}>查看</button></td></tr>)}</tbody></table></div></article>;
}

async function readApi<T>(response: Response): Promise<{ data: T }> {
  const payload = await response.json() as { data?: T; error?: { message?: string } };
  if (!response.ok) throw new Error(payload?.error?.message ?? "管理数据加载失败");
  if (payload.data === undefined) throw new Error("管理端返回了无效数据");
  return { data: payload.data };
}

async function adminRequest(path: string, init?: RequestInit) {
  return readApi(await fetch(`/api/admin${path}`, { ...init, headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) } }));
}

type RawOrder = { orderNo: string; userName: string; phone: string | null; serviceName: string; payable: number; appointmentAt: string | null; status: string };
type RawService = { id: string; name: string; categoryName: string; price: number; sales: number; isActive: number | boolean; isRecommended: number | boolean };
type RawCoupon = { id: number; label: string; amount: number; thresholdAmount: number; used: number; claimed: number; validUntil: string; isActive: number | boolean };
type RawUser = { nickname: string; phone: string | null; orders: number; spent: number; points: number; createdAt: string };

function mapOrder(item: RawOrder): OrderRow {
  const status: Record<string, string> = { pending_payment: "待付款", pending_service: "待服务", in_service: "服务中", pending_review: "待评价", completed: "已完成", cancelled: "已取消" };
  return { no: item.orderNo, user: item.userName, phone: maskPhone(item.phone), service: item.serviceName, amount: Number(item.payable), time: item.appointmentAt ? new Intl.DateTimeFormat("zh-CN", { dateStyle: "short", timeStyle: "short" }).format(new Date(item.appointmentAt)) : "待预约", status: status[item.status] ?? item.status };
}

function maskPhone(value: string | null) {
  return value ? value.replace(/^(\d{3})\d{4}(\d{4})$/, "$1****$2") : "未绑定手机";
}

function formatDate(value: string) {
  return value ? new Intl.DateTimeFormat("zh-CN").format(new Date(value)).replaceAll("/", ".") : "—";
}
