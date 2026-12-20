import React from "react";
import { Link } from "react-router-dom";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function StatCard({
  icon: Icon,
  label,
  value,
  change,
  subtext = "vs last month",
  tone = "purple",
  to,
  onClick,
}) {
  const isDown = change && change.startsWith("-");

  const content = (
    <article className={`stat-card ${to || onClick ? "cursor-pointer hover:border-purple-300 dark:hover:border-purple-700 transition-all hover:shadow-md" : ""}`} onClick={onClick}>
      <div className={`stat-icon ${tone}`}>
        {Icon && <Icon size={19} />}
      </div>
      <p>{label}</p>
      <strong>{value}</strong>
      {change && (
        <span className={isDown ? "change down" : "change"}>
          {isDown ? (
            <TrendingDown size={13} className="flex-shrink-0" />
          ) : (
            <TrendingUp size={13} className="flex-shrink-0" />
          )}
          <span>{change}</span>
          <small>{subtext}</small>
        </span>
      )}
      {!change && subtext && (
        <span className="text-[11px] text-slate-400 mt-1 block font-normal">
          {subtext}
        </span>
      )}
    </article>
  );

  if (to) {
    return (
      <Link to={to} className="block no-underline text-inherit focus:outline-none">
        {content}
      </Link>
    );
  }

  return content;
}
