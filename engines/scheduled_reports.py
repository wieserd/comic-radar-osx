"""
Comic Radar OS - Automated Weekly Intelligence Report Engine
engines/scheduled_reports.py

Synthesizes longitudinal market signals, competitor release timelines,
and breakout opportunity alerts into periodic/weekly executive digests.
"""

from typing import Any, Dict, List, Optional
from datetime import datetime, timezone
import json

from db.db_workspace import (
    save_weekly_digest,
    list_weekly_digests,
    get_weekly_digest,
    get_workspace_connection
)
from engines.competitor_calendar_engine import build_competitor_release_calendar
from engines.opportunity_alerts_engine import generate_consolidated_opportunity_inbox
from engines.bsr_sales_model import calculate_empirical_sales_velocity


def _get_top_market_movers(limit: int = 5) -> List[Dict[str, Any]]:
    """Identifies the fastest-moving titles in the warehouse based on BSR rank."""
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("""
        SELECT asin, MIN(bsr_rank) as best_rank, MAX(bsr_rank) as worst_rank,
               COUNT(*) as snapshot_count
        FROM bsr_history
        WHERE bsr_rank > 0
        GROUP BY asin
        HAVING snapshot_count >= 1
        ORDER BY best_rank ASC
        LIMIT ?
    """, (limit,))
    rows = [dict(r) for r in c.fetchall()]
    conn.close()

    movers = []
    for r in rows:
        vel = calculate_empirical_sales_velocity(r["best_rank"])
        movers.append({
            "asin": r["asin"],
            "best_bsr": r["best_rank"],
            "estimated_daily_units": vel.get("daily_units", 0.0),
            "estimated_monthly_units": vel.get("monthly_units", 0),
            "velocity_tier": vel.get("velocity_tier", "Moderate Steady-Seller")
        })
    return movers


def generate_weekly_market_digest(week_label: Optional[str] = None) -> Dict[str, Any]:
    """
    Synthesizes a comprehensive weekly intelligence report across:
    1. Opportunity Inbox Signals (Surges & Gaps)
    2. Competitor Release Calendar & Clashing Warnings
    3. Market Movers & Sales Velocity Leaders
    """
    now = datetime.now(timezone.utc)
    if not week_label:
        week_label = now.strftime("%Y-W%W")

    # 1. Opportunity Alerts
    inbox = generate_consolidated_opportunity_inbox(tracked_titles=[])
    alerts_feed = inbox.get("alerts", [])
    critical_count = inbox.get("critical_count", 0)

    # 2. Competitor Release Schedule & Windows
    calendar = build_competitor_release_calendar()
    release_gaps = calendar.get("release_gap_opportunities", [])
    clashing_warnings = calendar.get("clashing_warnings", [])

    # 3. Warehouse Movers
    movers = _get_top_market_movers(5)

    # 4. Synthesize Markdown Brief
    md_lines = [
        f"# 📊 Comic Market Intelligence Executive Digest — {week_label}",
        f"*Generated: {now.strftime('%B %d, %Y %H:%M UTC')} | Priority Signals: {critical_count} Critical, {len(alerts_feed)} Total*",
        "",
        "---",
        "",
        "## 1. Executive Summary & Action Priority",
        f"- **Active Competitor Releases Tracked:** {calendar.get('total_competitor_releases_tracked', 0)} titles across sequential volumes.",
        f"- **Counter-Programming Windows:** {len(release_gaps)} release gap months identified with below-average competitive saturation.",
        f"- **Immediate Market Surges:** {len(movers)} velocity leaders logged with sustained BSR acceleration.",
        "",
        "## 2. High-Priority Market Opportunities",
    ]

    if alerts_feed:
        for alert in alerts_feed[:4]:
            sev_badge = "🔴 CRITICAL" if alert.get("severity") == "critical" else "🟡 HIGH"
            md_lines.append(f"### {sev_badge}: {alert.get('headline', 'Alert')}")
            md_lines.append(f"**Diagnosis:** {alert.get('message', '')}")
            md_lines.append(f"**Action Recommended:** `{alert.get('action_recommended', '')}`")
            md_lines.append("")
    else:
        md_lines.append("No active critical divergence alerts this week. Market in steady equilibrium.\n")

    md_lines.append("## 3. Competitor Publishing Schedule & Release Gaps")
    if release_gaps:
        md_lines.append("| Release Month | Competing Releases | Strategic Opportunity |")
        md_lines.append("| :--- | :---: | :--- |")
        for gap in release_gaps[:3]:
            md_lines.append(f"| **{gap.get('month')}** | {gap.get('release_count')} titles | {gap.get('opportunity')} |")
        md_lines.append("")
    else:
        md_lines.append("Competitor release cadence is evenly distributed over the next 12 months.\n")

    if clashing_warnings:
        md_lines.append("### ⚠️ Clashing Risk Warnings")
        for cl in clashing_warnings[:2]:
            md_lines.append(f"- **{cl.get('month')}:** {cl.get('warning')} Notable titles: *{', '.join(cl.get('major_titles', []))}*")
        md_lines.append("")

    md_lines.append("## 4. Benchmark Sales Velocity Leaders")
    if movers:
        md_lines.append("| ASIN | Best Recorded BSR | Est. Daily Units | Est. Monthly Units | Velocity Tier |")
        md_lines.append("| :--- | :---: | :---: | :---: | :--- |")
        for m in movers:
            md_lines.append(f"| `{m['asin']}` | #{m['best_bsr']:,} | {m['estimated_daily_units']:.1f} | {m['estimated_monthly_units']:,} | {m['velocity_tier']} |")
        md_lines.append("")

    md_lines.append("---")
    md_lines.append("*Automated digest compiled by Comic Radar OS Intelligence Pipeline.*")

    summary_markdown = "\n".join(md_lines)

    digest_payload = {
        "week_label": week_label,
        "generated_at": now.isoformat(),
        "alerts_count": len(alerts_feed),
        "critical_alerts_count": critical_count,
        "release_gaps": release_gaps,
        "clashing_warnings": clashing_warnings,
        "movers": movers,
        "total_tracked_competitors": calendar.get("total_competitor_releases_tracked", 0)
    }

    metrics_summary = {
        "critical_count": critical_count,
        "gaps_count": len(release_gaps),
        "movers_count": len(movers)
    }

    record = save_weekly_digest({
        "week_label": week_label,
        "title": f"Weekly Comic Market Intelligence Brief ({week_label})",
        "summary_markdown": summary_markdown,
        "payload": digest_payload,
        "metrics_summary": metrics_summary
    })

    return {
        "status": "success",
        "digest_id": record["id"],
        "week_label": week_label,
        "title": f"Weekly Comic Market Intelligence Brief ({week_label})",
        "summary_markdown": summary_markdown,
        "metrics_summary": metrics_summary,
        "payload": digest_payload
    }
