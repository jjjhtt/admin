"use client";

import { useMemo, useState } from "react";

type Section = "dashboard" | "orders" | "services" | "coupons" | "users";

const navItems: { id: Section; label: string; icon: string; count?: number }[] = [
  { id: "dashboard", label: "经营概览", icon: "⌂" },
  { id: "orders", label: "订单管理", icon: "▣", count: 12 },
  { id: "services", label: "服务管理", icon: "◇" },
  { id: "coupons", label: "优惠券", icon: "%" },
  { id: "users", label: "用户管理", icon: "◎" },
];

const orders = [
  { no: "YJ2607170001842", user: "李女士", phone: "138****7821", service: "4小时全屋保洁", amount: 119, time: "今天 14:00", status: "待服务" },
  { no: "YJ2607170002776", user: "陈先生", phone: "186****3490", service: "油烟机拆洗", amount: 138, time: "今天 15:30", status: "服务中" },
  { no: "YJ2607170003095", user: "周女士", phone: "159****6143", service: "全屋深度保洁", amount: 168, time: "今天 17:00", status: "待确认" },
  { no: "YJ2607160004611", user: "王先生", phone: "133****2077", service: "空调挂机清洗 ×2", amount: 226, time: "明天 09:00", status: "已完成" },
  { no: "YJ2607160005128", user: "赵女士", phone: "177****8592", service: "新居开荒保洁", amount: 399, time: "明天 10:30", status: "待服务" },
  { no: "YJ2607160006203", user: "刘先生", phone: "189****4556", service: "床垫深度除螨", amount: 199, time: "明天 13:00", status: "已取消" },
];

const services = [
  { name: "2小时日常保洁", category: "日常保洁", price: 79, sales: 1768, status: "上架", recommended: true },
  { name: "全屋深度保洁", category: "深度保洁", price: 168, sales: 1492, status: "上架", recommended: true },
  { name: "油烟机拆洗", category: "家电清洗", price: 128, sales: 1324, status: "上架", recommended: true },
  { name: "全屋玻璃清洁", category: "玻璃清洁", price: 99, sales: 1194, status: "上架", recommended: true },
  { name: "衣橱收纳整理", category: "收纳整理", price: 169, sales: 1008, status: "上架", recommended: false },
  { name: "住家保姆服务", category: "保姆月嫂", price: 298, sales: 524, status: "下架", recommended: false },
];

const coupons = [
  { name: "新人专享", discount: "¥30", condition: "满 99 元可用", used: 1284, total: 2000, expiry: "2026.08.31", status: "进行中" },
  { name: "家庭清洁券", discount: "¥20", condition: "满 159 元可用", used: 826, total: 1500, expiry: "2026.09.15", status: "进行中" },
  { name: "焕新大额券", discount: "¥50", condition: "满 399 元可用", used: 316, total: 800, expiry: "2026.12.31", status: "进行中" },
  { name: "日常保洁券", discount: "¥15", condition: "满 89 元可用", used: 1000, total: 1000, expiry: "2026.06.28", status: "已结束" },
];

const users = [
  { name: "李女士", phone: "138****7821", orders: 18, spent: 2860, points: 1280, joined: "2025.09.12" },
  { name: "陈先生", phone: "186****3490", orders: 12, spent: 1946, points: 860, joined: "2025.11.06" },
  { name: "周女士", phone: "159****6143", orders: 9, spent: 1688, points: 720, joined: "2026.01.18" },
  { name: "王先生", phone: "133****2077", orders: 7, spent: 1206, points: 590, joined: "2026.02.21" },
  { name: "赵女士", phone: "177****8592", orders: 5, spent: 897, points: 430, joined: "2026.04.09" },
];

const trend = [42, 55, 47, 68, 59, 73, 63, 82, 75, 88, 78, 94];

function Status({ children }: { children: string }) {
  const tone = children.includes("取消") || children.includes("结束") || children.includes("下架")
    ? "muted"
    : children.includes("完成") || children.includes("上架") || children.includes("进行")
      ? "success"
      : children.includes("服务中") ? "info" : "warning";
  return <span className={`status ${tone}`}><i />{children}</span>;
}

export default function Home() {
  const [section, setSection] = useState<Section>("dashboard");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  const filteredOrders = useMemo(() => orders.filter(order =>
    `${order.no}${order.user}${order.service}${order.status}`.toLowerCase().includes(query.toLowerCase())
  ), [query]);

  const title = navItems.find(item => item.id === section)?.label ?? "经营概览";
  const flash = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2200);
  };

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
        <div className="brand"><span className="brand-mark">悦</span><div><strong>悦家到家</strong><small>运营管理中心</small></div></div>
        <nav aria-label="主导航">
          <p className="nav-label">工作台</p>
          {navItems.map(item => (
            <button key={item.id} className={section === item.id ? "active" : ""} onClick={() => { setSection(item.id); setMobileNav(false); setQuery(""); }}>
              <span className="nav-icon">{item.icon}</span>{item.label}{item.count ? <b>{item.count}</b> : null}
            </button>
          ))}
          <p className="nav-label nav-gap">系统</p>
          <button onClick={() => flash("设置中心即将开放")}><span className="nav-icon">⚙</span>系统设置</button>
          <button onClick={() => flash("帮助文档即将开放")}><span className="nav-icon">?</span>帮助中心</button>
        </nav>
        <div className="sidebar-card"><span>本月服务目标</span><strong>82%</strong><div className="progress"><i style={{ width: "82%" }} /></div><small>已完成 1,968 / 2,400 单</small></div>
        <div className="operator"><span className="avatar">林</span><div><strong>林晓 · 运营主管</strong><small>admin@yuejia.cn</small></div><button aria-label="更多">⋮</button></div>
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
          {section === "dashboard" && <Dashboard setSection={setSection} flash={flash} />}
          {section === "orders" && <Orders rows={filteredOrders} query={query} setQuery={setQuery} flash={flash} />}
          {section === "services" && <Services flash={flash} />}
          {section === "coupons" && <Coupons flash={flash} />}
          {section === "users" && <Users flash={flash} />}
        </div>
      </section>
      {notice && <div className="toast"><span>✓</span>{notice}</div>}
    </main>
  );
}

function Dashboard({ setSection, flash }: { setSection: (s: Section) => void; flash: (s: string) => void }) {
  return <>
    <div className="welcome"><div><span>2026 年 7 月 17 日 · 星期五</span><h2>早上好，林晓</h2><p>今天有 <b>12 笔</b>订单等待处理，3 项服务库存需要关注。</p></div><button onClick={() => setSection("orders")}>查看待处理订单 <span>→</span></button></div>
    <div className="metrics">
      <Metric label="今日成交额" value="¥ 18,624" change="+12.8%" icon="¥" tone="green" note="较昨日" />
      <Metric label="今日订单" value="128" change="+8.2%" icon="单" tone="orange" note="较昨日" />
      <Metric label="新增用户" value="46" change="+16.4%" icon="人" tone="blue" note="较昨日" />
      <Metric label="服务完成率" value="96.8%" change="+2.1%" icon="✓" tone="purple" note="本周平均" />
    </div>
    <div className="dashboard-grid">
      <article className="panel chart-panel">
        <div className="panel-head"><div><h3>经营趋势</h3><p>近 12 天成交额与订单变化</p></div><div className="legend"><span><i className="green-dot" />成交额</span><button onClick={() => flash("已切换至近 30 天")}>近 12 天⌄</button></div></div>
        <div className="chart"><div className="y-labels"><span>24k</span><span>18k</span><span>12k</span><span>6k</span><span>0</span></div><div className="bars">{trend.map((height, index) => <div className="bar-col" key={index}><div className="bar-value" style={{ height: `${height}%` }}><i /></div><span>{index + 6}日</span></div>)}</div></div>
      </article>
      <article className="panel category-panel">
        <div className="panel-head"><div><h3>服务品类占比</h3><p>本月累计 1,968 单</p></div><button className="more" onClick={() => setSection("services")}>•••</button></div>
        <div className="donut-wrap"><div className="donut"><div><b>1,968</b><span>总订单</span></div></div></div>
        <div className="category-list"><span><i className="c1" />日常保洁 <b>38%</b></span><span><i className="c2" />家电清洗 <b>26%</b></span><span><i className="c3" />深度保洁 <b>21%</b></span><span><i className="c4" />其他服务 <b>15%</b></span></div>
      </article>
    </div>
    <div className="bottom-grid">
      <article className="panel order-panel"><div className="panel-head"><div><h3>最新订单</h3><p>实时同步小程序订单</p></div><button className="text-link" onClick={() => setSection("orders")}>查看全部 →</button></div><OrderTable rows={orders.slice(0, 4)} compact flash={flash} /></article>
      <article className="panel alerts"><div className="panel-head"><div><h3>待办提醒</h3><p>需要你关注的事项</p></div><b>5</b></div>
        <button onClick={() => setSection("orders")}><span className="alert-icon orange">!</span><div><strong>12 笔订单待确认</strong><small>最早一笔已等待 18 分钟</small></div><em>→</em></button>
        <button onClick={() => setSection("services")}><span className="alert-icon red">↓</span><div><strong>3 项服务即将下架</strong><small>请及时检查服务状态</small></div><em>→</em></button>
        <button onClick={() => setSection("coupons")}><span className="alert-icon blue">%</span><div><strong>优惠券使用率异常</strong><small>较上周下降 12%</small></div><em>→</em></button>
      </article>
    </div>
  </>;
}

function Metric({ label, value, change, icon, tone, note }: { label: string; value: string; change: string; icon: string; tone: string; note: string }) {
  return <article className="metric"><div className={`metric-icon ${tone}`}>{icon}</div><p>{label}</p><h3>{value}</h3><small><b>{change}</b> {note}</small></article>;
}

function Orders({ rows, query, setQuery, flash }: { rows: typeof orders; query: string; setQuery: (v: string) => void; flash: (s: string) => void }) {
  return <article className="panel page-panel"><div className="filter-row"><div className="tabs"><button className="selected">全部订单 <b>128</b></button><button>待付款 8</button><button>待服务 32</button><button>服务中 16</button><button>已完成 68</button></div><label className="table-search">⌕<input value={query} onChange={e => setQuery(e.target.value)} placeholder="搜索订单号或用户" /></label></div><OrderTable rows={rows} flash={flash} /><div className="pagination"><span>共 128 条记录</span><div><button disabled>‹</button><button className="current">1</button><button>2</button><button>3</button><button>…</button><button>13</button><button>›</button></div></div></article>;
}

function OrderTable({ rows, compact = false, flash }: { rows: typeof orders; compact?: boolean; flash: (s: string) => void }) {
  return <div className="table-wrap"><table><thead><tr><th>订单 / 用户</th><th>服务项目</th><th>预约时间</th><th>实付金额</th><th>状态</th><th /></tr></thead><tbody>{rows.map(order => <tr key={order.no}><td><strong>{order.no}</strong><small>{order.user} · {order.phone}</small></td><td>{order.service}</td><td>{order.time}</td><td><b>¥{order.amount}.00</b></td><td><Status>{order.status}</Status></td><td><button className="row-action" onClick={() => flash(`已打开订单 ${order.no.slice(-4)} 的详情`)}>{compact ? "查看" : "详情"}</button></td></tr>)}</tbody></table>{rows.length === 0 && <div className="empty">没有找到匹配的订单</div>}</div>;
}

function Services({ flash }: { flash: (s: string) => void }) {
  return <article className="panel page-panel"><div className="section-summary"><div><span>40</span><small>全部服务</small></div><div><span>38</span><small>已上架</small></div><div><span>8</span><small>首页推荐</small></div><div><span>20</span><small>服务分类</small></div></div><div className="filter-row slim"><div className="tabs"><button className="selected">全部服务</button><button>已上架</button><button>已下架</button></div><button className="secondary" onClick={() => flash("服务排序已保存")}>调整排序</button></div><div className="service-grid">{services.map(service => <article className="service-card" key={service.name}><div className="service-art"><span>{service.name.slice(0, 1)}</span>{service.recommended && <b>推荐</b>}</div><div className="service-body"><p>{service.category}</p><h3>{service.name}</h3><div><strong>¥{service.price}<small> / 次起</small></strong><span>已售 {service.sales}</span></div><footer><Status>{service.status}</Status><button onClick={() => flash(`正在编辑“${service.name}”`)}>编辑</button></footer></div></article>)}</div></article>;
}

function Coupons({ flash }: { flash: (s: string) => void }) {
  return <article className="panel page-panel"><div className="filter-row"><div className="tabs"><button className="selected">全部优惠券 5</button><button>进行中 3</button><button>已结束 2</button></div></div><div className="coupon-list">{coupons.map(coupon => <article key={coupon.name}><div className="coupon-value"><strong>{coupon.discount}</strong><span>{coupon.condition}</span></div><div className="coupon-info"><div><Status>{coupon.status}</Status><h3>{coupon.name}</h3><p>有效期至 {coupon.expiry}</p></div><div className="usage"><span>领取 / 限量 <b>{coupon.used} / {coupon.total}</b></span><div className="progress"><i style={{ width: `${coupon.used / coupon.total * 100}%` }} /></div></div><button className="secondary" onClick={() => flash(`正在编辑“${coupon.name}”`)}>编辑</button></div></article>)}</div></article>;
}

function Users({ flash }: { flash: (s: string) => void }) {
  return <article className="panel page-panel"><div className="section-summary"><div><span>8,426</span><small>累计用户</small></div><div><span>46</span><small>今日新增</small></div><div><span>62.4%</span><small>30 日复购率</small></div><div><span>¥216</span><small>用户平均消费</small></div></div><div className="table-wrap"><table><thead><tr><th>用户</th><th>累计订单</th><th>累计消费</th><th>积分</th><th>注册时间</th><th /></tr></thead><tbody>{users.map((user, index) => <tr key={user.phone}><td><div className={`user-cell u${index + 1}`}><span>{user.name.slice(0, 1)}</span><div><strong>{user.name}</strong><small>{user.phone}</small></div></div></td><td>{user.orders} 单</td><td><b>¥{user.spent.toLocaleString()}</b></td><td>{user.points}</td><td>{user.joined}</td><td><button className="row-action" onClick={() => flash(`已打开${user.name}的用户档案`)}>查看</button></td></tr>)}</tbody></table></div></article>;
}
