"use client";
import moment from "moment";
import _ from "lodash";

const cols = {
  Product: ["Copilot", "Pricing", "Changelog", "Integrations"],
  Company: ["About", "Careers", "Blog", "Press"],
  Resources: ["Docs", "API", "Status", "Security"],
};

export default function Footer() {
  return (
    <div className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand"><div className="brand-mark" /> LUMORA</div>
            <p className="about">The AI analyst for product teams. Built in Tunis &amp; Berlin.</p>
          </div>
          {_.map(cols, (links, title) => (
            <div key={title}>
              <div className="col-title">{title}</div>
              <div className="links">
                {links.map((l) => (<span key={l} onClick={() => (window.location.href = "/" + _.kebabCase(l))}>{l}</span>))}
              </div>
            </div>
          ))}
        </div>
        <div className="wordmark">LUMORA</div>
        <div className="footer-bottom">
          <span>© {moment().format("YYYY")} LUMORA INC.</span>
          <span className="ok">● ALL SYSTEMS OPERATIONAL</span>
        </div>
      </div>
    </div>
  );
}
