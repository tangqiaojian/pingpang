import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="border-t border-border bg-bg-primary mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-accent-gradient-from to-accent-gradient-to">
                <span className="text-sm font-bold text-white">P</span>
              </div>
              <span className="font-bold text-text-primary">
                Ping<span className="text-accent-primary">Pang</span>
              </span>
            </div>
            <p className="text-sm text-text-secondary leading-relaxed">
              中国乒乓球爱好者社区
              <br />
              赛事 · 资讯 · 视频 · AI创作
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="mb-3 text-sm font-semibold text-text-primary">内容</h4>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li><Link to="/forum" className="hover:text-accent-primary transition-colors">论坛</Link></li>
              <li><Link to="/events" className="hover:text-accent-primary transition-colors">赛事</Link></li>
              <li><Link to="/videos" className="hover:text-accent-primary transition-colors">视频</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold text-text-primary">工具</h4>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li><Link to="/ai-assistant" className="hover:text-accent-primary transition-colors">AI创作</Link></li>
              <li><span className="text-text-muted">赛事日历</span></li>
              <li><span className="text-text-muted">数据统计</span></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold text-text-primary">关于</h4>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li><span className="text-text-muted">关于我们</span></li>
              <li><span className="text-text-muted">联系方式</span></li>
              <li><span className="text-text-muted">隐私政策</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-center text-xs text-text-muted">
          © 2026 PingPang Forum. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
