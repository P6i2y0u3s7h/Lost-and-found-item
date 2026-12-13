import { Globe, Mail, MessageCircle, Share2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer id="about" className="border-t border-[#E2E8F0] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Logo />
            <p className="mt-4 text-sm text-[#64748B] leading-relaxed">
              FindIt is the modern AI-assisted lost and found network built for
              university campuses—helping students recover belongings faster and
              more securely.
            </p>
            <div className="mt-5 flex items-center gap-3">
              {[
                { label: 'Campus Network', icon: Globe, href: '#network' },
                { label: 'Community Chat', icon: MessageCircle, href: '#chat' },
                { label: 'Email Support', icon: Mail, href: 'mailto:support@findit.university.edu' },
                { label: 'Share FindIt', icon: Share2, href: '#share' },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  onClick={(e) => {
                    if (social.href.startsWith('#')) e.preventDefault();
                  }}
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] text-[#64748B] hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#4F46E5] transition-colors"
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold text-[#0F172A]">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#64748B]">
              <li>
                <Link to="/browse" className="hover:text-[#4F46E5] transition-colors">
                  Browse Items
                </Link>
              </li>
              <li>
                <Link to="/report/lost" className="hover:text-[#4F46E5] transition-colors">
                  Report Lost Item
                </Link>
              </li>
              <li>
                <Link to="/report/found" className="hover:text-[#4F46E5] transition-colors">
                  Report Found Item
                </Link>
              </li>
              <li>
                <Link to="/dashboard/matches" className="hover:text-[#4F46E5] transition-colors">
                  AI Smart Matching
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold text-[#0F172A]">
              Support &amp; Campus
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#64748B]">
              <li>
                <a href="#about" className="hover:text-[#4F46E5] transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <Link to="/dashboard/notifications" className="hover:text-[#4F46E5] transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <a
                  href="mailto:support@findit.university.edu"
                  className="inline-flex items-center gap-1.5 hover:text-[#4F46E5] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Contact
                </a>
              </li>
              <li>
                <span className="inline-flex items-center gap-1.5 text-[#64748B]">
                  <Globe className="w-3.5 h-3.5" />
                  Campus Student Union Desk
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold text-[#0F172A]">
              Legal
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#64748B]">
              <li>
                <Link to="/browse" className="hover:text-[#4F46E5] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/browse" className="hover:text-[#4F46E5] transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#4F46E5] transition-colors">
                  Campus Verification Guidelines
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row text-xs text-[#64748B]">
          <p>© {CURRENT_YEAR} FindIt Campus Platform. All rights reserved.</p>
          <p>Built for university communities with verified student safety.</p>
        </div>
      </div>
    </footer>
  );
}
