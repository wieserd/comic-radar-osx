"""
Streamlit Web-Dashboard für den Amazon Comic Bestseller Scanner & BI Command Center.
"""
import streamlit as st
import pandas as pd
from core.config import CATEGORIES, DEFAULT_PARTNER_TAG
from db.database import (
    init_db,
    save_scan,
    get_latest_scan_items,
    get_previous_scan_items
)
from scrapers.scanner import scrape_category
from engines.analytics import (
    detect_volume_info,
    detect_publisher_category,
    estimate_daily_sales,
    evaluate_opportunity,
    extract_keywords_and_tropes,
    generate_actionable_insights
)

# Seiten-Konfiguration
st.set_page_config(
    page_title="Comic Business Intelligence Radar",
    page_icon="📚",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Datenbank initialisieren
init_db()

# Custom Styling
st.markdown("""
<style>
    .kpi-card {
        background-color: #f8f9fa;
        border-radius: 8px;
        padding: 16px;
        border-left: 5px solid #ff9900;
        margin-bottom: 12px;
    }
    .action-card {
        background-color: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        padding: 18px;
        margin-bottom: 14px;
        box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    .tag-breakout { background-color: #ffeaa7; color: #d63031; padding: 2px 8px; border-radius: 4px; font-weight: bold; font-size: 0.85em; }
    .tag-frustrated { background-color: #dfe6e9; color: #2d3436; padding: 2px 8px; border-radius: 4px; font-weight: bold; font-size: 0.85em; }
    .tag-premium { background-color: #e3f2fd; color: #1976d2; padding: 2px 8px; border-radius: 4px; font-weight: bold; font-size: 0.85em; }
    .tag-vol1 { background-color: #e8f5e9; color: #2e7d32; padding: 2px 8px; border-radius: 4px; font-weight: bold; font-size: 0.85em; }
    .delta-up { color: #28a745; font-weight: bold; }
    .delta-down { color: #dc3545; font-weight: bold; }
    .delta-new { color: #17a2b8; font-weight: bold; }
    .delta-same { color: #6c757d; }
</style>
""", unsafe_allow_html=True)

# ----------------- SIDEBAR -----------------
st.sidebar.title("📚 Comic BI Command")
st.sidebar.markdown("**Amazon.com Bestseller Intelligence**")

# PartnerNet Tracking ID
partner_tag = st.sidebar.text_input(
    "Amazon PartnerNet Tag",
    value=st.session_state.get("partner_tag", DEFAULT_PARTNER_TAG),
    placeholder="z. B. meincomic-20",
    help="Deine PartnerNet Tracking-ID. Wird automatisch an alle Links angehängt."
)
st.session_state["partner_tag"] = partner_tag

st.sidebar.divider()

# Kategorie-Auswahl
cat_keys = list(CATEGORIES.keys())
cat_names = [CATEGORIES[k]["name"] for k in cat_keys]
selected_cat_name = st.sidebar.selectbox("Kategorie auswählen:", cat_names)
selected_cat_key = cat_keys[cat_names.index(selected_cat_name)]
selected_cat_info = CATEGORIES[selected_cat_key]

st.sidebar.caption(selected_cat_info["description"])

st.sidebar.divider()
st.sidebar.subheader("🔄 Bestseller Scan")
scan_pages = st.sidebar.radio("Seiten scannen:", [1, 2], index=1, format_func=lambda x: f"Top {x * 50}")

if st.sidebar.button("🚀 Bestseller jetzt scannen", use_container_width=True, type="primary"):
    with st.spinner(f"Scanne {selected_cat_name} auf Amazon.com..."):
        result = scrape_category(
            selected_cat_info["url"],
            partner_tag=partner_tag,
            max_pages=scan_pages
        )
        if result["success"]:
            items = result["items"]
            save_scan(selected_cat_key, selected_cat_name, items)
            st.sidebar.success(f"Erfolgreich! {len(items)} Bestseller gespeichert.")
        else:
            st.sidebar.error(f"Scan-Fehler: {result['error']}")

# ----------------- DATEN LADEN & BI-ENRICHMENT -----------------
scanned_at, items = get_latest_scan_items(selected_cat_key)
prev_scanned_at, prev_dict = get_previous_scan_items(selected_cat_key)

# ----------------- HAUPTANSICHT -----------------
st.title(f"📖 {selected_cat_name}")

if not items:
    st.info("Noch keine Daten vorhanden. Klicke links auf **'Bestseller jetzt scannen'**, um den ersten Scan durchzuführen!")
    st.stop()

# Letzter Scan Zeitstempel
c_head1, c_head2 = st.columns([3, 1])
with c_head1:
    st.caption(f"Aktueller Datenstand: **{scanned_at}** (Amazon.com)")
with c_head2:
    if prev_scanned_at:
        st.caption(f"Vergleichsbasis: {prev_scanned_at}")

# DataFrame anreichern mit BI-Logik
df = pd.DataFrame(items)

# 1. Delta berechnen
def compute_delta(row):
    key = row["asin"] if row["asin"] else row["title"]
    if key not in prev_dict:
        return "NEU"
    prev_rank = prev_dict[key]
    delta = prev_rank - row["rank"]
    if delta > 0:
        return f"+{delta}"
    elif delta < 0:
        return f"{delta}"
    return "0"

if prev_dict:
    df["delta"] = df.apply(compute_delta, axis=1)
else:
    df["delta"] = "–"

# 2. Band-Erkennung & Publisher Detection
vol_infos = df["title"].apply(detect_volume_info)
df["volume_type"] = [v["type"] for v in vol_infos]
df["volume_label"] = [v["label"] for v in vol_infos]
df["pub_category"] = df.apply(lambda r: detect_publisher_category(r["title"], r.get("author", "")), axis=1)

# 3. Sales & Revenue Estimator
df["est_daily_sales"] = df["rank"].apply(lambda r: estimate_daily_sales(r, selected_cat_key))
df["est_daily_revenue"] = df.apply(lambda r: round(r["est_daily_sales"] * (r["price"] if pd.notnull(r["price"]) else 12.0), 2), axis=1)

# 4. Opportunity Scoring
df["opp_tags"] = df.apply(evaluate_opportunity, axis=1)

# Insights berechnen
insights = generate_actionable_insights(df, selected_cat_name)

# ----------------- TOP KPI METRIKEN -----------------
m1, m2, m3, m4, m5 = st.columns(5)
with m1:
    st.metric("Top 100 Titel", len(df))
with m2:
    total_est_daily_rev = df["est_daily_revenue"].sum()
    st.metric("Est. Tagesumsatz (Top 100)", f"${total_est_daily_rev:,.0f}")
with m3:
    st.metric("Band 1 Anteil (Neuleser)", f"{insights.get('vol1_pct', 0)}%")
with m4:
    st.metric("Preis-Sweetspot", insights.get('price_sweetspot', '–'))
with m5:
    st.metric("🔥 Marktlücken (Breakouts)", insights.get('breakout_count', 0))

st.divider()

# ----------------- TABS -----------------
tab_actions, tab_keywords, tab_list, tab_market, tab_history, tab_export = st.tabs([
    "🎯 Handlungsempfehlungen ('Was tun?')",
    "🔍 Keyword- & Tropes-Radar",
    "📋 Bestseller Detail-Liste",
    "📊 Markt- & Funnel-Struktur",
    "📈 Rang-Entwicklung",
    "💾 Export (CSV)"
])

# ----------------- TAB 1: ACTIONABLE BI -----------------
with tab_actions:
    st.subheader("💡 Was sollst du als Comic-Schaffender jetzt tun?")
    st.write("Diese automatisierten Handlungsempfehlungen leiten sich direkt aus den aktuellen Verkaufsdaten und Leserverhalten auf Amazon.com ab:")

    for action in insights.get("actions", []):
        with st.container():
            st.markdown(f"""
            <div class="action-card">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <h4 style="margin:0;">{action['topic']}</h4>
                    <span style="font-size:0.85em; font-weight:bold; color:#ff9900;">{action['status']}</span>
                </div>
                <p style="margin-top:8px; font-size:1.05em; color:#333;">{action['text']}</p>
            </div>
            """, unsafe_allow_html=True)

    st.divider()
    st.subheader("🔥 Breakout-Hits & Marktlücken (Zum Analysieren & Nachahmen)")
    st.caption("Diese Titel ranken weit oben, obwohl sie **wenig Social Proof / Rezensionen** haben. Das bedeutet: Hier zieht das Thema/Cover die Leser organisch an!")

    breakout_df = df[df["opp_tags"].apply(lambda tags: "🔥 Breakout-Hit (Marktlücke)" in tags or "⚡ Schneller Aufsteiger" in tags)]
    if not breakout_df.empty:
        for _, row in breakout_df.iterrows():
            c_b1, c_b2, c_b3, c_b4 = st.columns([1, 1.5, 5, 2.5])
            with c_b1:
                st.markdown(f"### #{row['rank']}")
            with c_b2:
                if row.get("image_url"):
                    st.image(row["image_url"], width=80)
            with c_b3:
                st.markdown(f"**{row['title']}**")
                st.caption(f"Autor: {row['author']} | Format: {row['format']} | Preis: **${row['price'] or 0:.2f}**")
                st.markdown(f"⭐ **{row['rating'] or '–'}** ({row['reviews_count'] or 0} Reviews) — *Geringe Review-Zahl bei Spitzenrang!*")
            with c_b4:
                st.info(f"Est. {row['est_daily_sales']} Verkäufe/Tag\n\n~${row['est_daily_revenue']:,.0f} / Tag")
                if row.get("url"):
                    st.link_button("Cover & Klappentext prüfen ↗", row["url"])
            st.write("---")
    else:
        st.info("Aktuell keine extremen Ausreißer mit < 150 Reviews in den Top 35. Die Charts werden derzeit stark von etablierten Backlists dominiert.")

# ----------------- TAB 2: KEYWORD & TROPES RADAR -----------------
with tab_keywords:
    st.subheader("🔍 Trend-Keywords & Story-Tropes")
    st.caption("Welche Schlagworte und Begriffe tauchen am häufigsten in den Bestseller-Titeln auf und wie viel Umsatz erzeugen sie?")

    kw_df = extract_keywords_and_tropes(df, top_n=25)
    if not kw_df.empty:
        col_kw1, col_kw2 = st.columns([3, 2])
        with col_kw1:
            st.dataframe(kw_df, use_container_width=True)
        with col_kw2:
            st.markdown("#### Häufigste Schlagworte")
            col_key = "keyword" if "keyword" in kw_df.columns else ("Keyword / Trope" if "Keyword / Trope" in kw_df.columns else kw_df.columns[0])
            col_val = "count" if "count" in kw_df.columns else ("Vorkommen" if "Vorkommen" in kw_df.columns else kw_df.columns[1])
            chart_data = kw_df.set_index(col_key)[col_val].head(10)
            st.bar_chart(chart_data)
            
            st.info("""
            **Tipp für deinen Veröffentlichungserfolg:**
            Nutze diese Keywords gezielt in deinem **Amazon KDP Untertitel**, in den **7 Backend-Suchbegriffen** und auf deiner Kickstarter-Seite, um vom bestehenden Suchvolumen zu profitieren.
            """)
    else:
        st.info("Zu wenige Titel für eine statistische Keyword-Analyse.")

# ----------------- TAB 3: DETAIL-LISTE -----------------
with tab_list:
    # Filter
    f1, f2, f3, f4 = st.columns([2, 2, 2, 3])
    with f1:
        f_types = ["Alle Typen"] + list(df["volume_type"].unique())
        s_type = st.selectbox("Serien-Typ:", f_types)
    with f2:
        f_formats = ["Alle Formate"] + sorted([f for f in df["format"].unique() if f != "Unbekannt"])
        s_format = st.selectbox("Format:", f_formats)
    with f3:
        opp_filter = st.selectbox("Opportunity Filter:", [
            "Alle Titel",
            "Nur Band 1 (Neuleser)",
            "Nur Marktlücken (Breakouts)",
            "Nur Premium ($25+)"
        ])
    with f4:
        s_search = st.text_input("Suche:", placeholder="Titel, Künstler, ASIN...")

    # Filter anwenden
    view_df = df.copy()
    if s_type != "Alle Typen":
        view_df = view_df[view_df["volume_type"] == s_type]
    if s_format != "Alle Formate":
        view_df = view_df[view_df["format"] == s_format]
    if opp_filter == "Nur Band 1 (Neuleser)":
        view_df = view_df[view_df["volume_type"] == "Band 1"]
    elif opp_filter == "Nur Marktlücken (Breakouts)":
        view_df = view_df[view_df["opp_tags"].apply(lambda tags: any("Breakout" in t for t in tags))]
    elif opp_filter == "Nur Premium ($25+)":
        view_df = view_df[(view_df["price"].notna()) & (view_df["price"] >= 25.0)]
    if s_search:
        q = s_search.lower()
        view_df = view_df[
            view_df["title"].str.lower().str.contains(q, na=False) |
            view_df["author"].str.lower().str.contains(q, na=False)
        ]

    st.write(f"Zeige **{len(view_df)}** Titel:")

    for _, row in view_df.iterrows():
        c_r, c_img, c_meta, c_sales = st.columns([1, 1.5, 5, 2.5])
        with c_r:
            st.markdown(f"### #{row['rank']}")
            d = str(row['delta'])
            if d.startswith("+"):
                st.markdown(f"<span class='delta-up'>▲ {d}</span>", unsafe_allow_html=True)
            elif d.startswith("-"):
                st.markdown(f"<span class='delta-down'>▼ {d}</span>", unsafe_allow_html=True)
            elif d == "NEU":
                st.markdown("<span class='delta-new'>★ NEU</span>", unsafe_allow_html=True)
            else:
                st.markdown("<span class='delta-same'>=</span>", unsafe_allow_html=True)

        with c_img:
            if row.get("image_url"):
                st.image(row["image_url"], width=80)
            else:
                st.text("Kein Bild")

        with c_meta:
            st.markdown(f"**{row['title']}**")
            author_txt = f"von *{row['author']}*" if row.get('author') else ""
            st.caption(f"{author_txt} • {row['volume_label']}")

            # Tags anzeigen
            tag_badges = []
            for t in row.get("opp_tags", []):
                if "Breakout" in t:
                    tag_badges.append(f"<span class='tag-breakout'>{t}</span>")
                elif "Frustrierte" in t:
                    tag_badges.append(f"<span class='tag-frustrated'>{t}</span>")
                elif "Premium" in t:
                    tag_badges.append(f"<span class='tag-premium'>{t}</span>")
                elif "Neuleser" in t:
                    tag_badges.append(f"<span class='tag-vol1'>{t}</span>")
            if tag_badges:
                st.markdown(" ".join(tag_badges), unsafe_allow_html=True)

            price_txt = f"**${row['price']:.2f}**" if pd.notnull(row['price']) else "Preis k.A."
            rating_txt = f"{row['rating']} ⭐" if pd.notnull(row['rating']) else ""
            rev_txt = f"({row['reviews_count']:,} Reviews)" if pd.notnull(row['reviews_count']) else ""
            st.markdown(f"{price_txt} &nbsp;|&nbsp; [{row['format']}] &nbsp;|&nbsp; {rating_txt} {rev_txt}")

        with c_sales:
            st.metric("Geschätzte Verkäufe", f"~{row['est_daily_sales']} / Tag")
            st.caption(f"Est. Tagesumsatz: **~${row['est_daily_revenue']:,.0f}**")
            if row.get("url"):
                st.link_button("Amazon öffnen ↗", row["url"], use_container_width=True)

        st.divider()

# ----------------- TAB 4: MARKT- & FUNNEL-STRUKTUR -----------------
with tab_market:
    st.subheader("📊 Marktaufteilung: Funnel & Formate")
    c_m1, c_m2 = st.columns(2)
    with c_m1:
        st.markdown("#### Serien-Struktur (Band 1 vs. Folgebände)")
        st.caption("Ein hoher Band 1 Anteil bedeutet: Der Markt wächst und absorbiert neue Serien!")
        st.bar_chart(df["volume_type"].value_counts())
    with c_m2:
        st.markdown("#### Formate")
        st.caption("Welche Bindungsarten verkaufen sich am stärksten?")
        fmt_counts = df[df["format"] != "Unbekannt"]["format"].value_counts()
        st.bar_chart(fmt_counts)

    st.divider()
    st.markdown("#### Preis-Verteilung über die Top 100")
    if not df["price"].dropna().empty:
        st.bar_chart(df.groupby("rank")["price"].mean().dropna())

# ----------------- TAB 5: RANG-ENTWICKLUNG -----------------
with tab_history:
    st.subheader("📈 Verkaufsrang-Historie")
    if not prev_dict:
        st.info("Führe in einigen Tagen einen weiteren Scan durch, um Verkaufsrang-Trends und Aufsteiger zu tracken.")
    else:
        st.write(f"Vergleich zwischen **{prev_scanned_at}** und **{scanned_at}**:")
        col_h1, col_h2 = st.columns(2)
        with col_h1:
            st.markdown("#### 🚀 Top Aufsteiger")
            climbers = df[df["delta"].str.startswith("+")].sort_values(by="rank")
            if not climbers.empty:
                st.dataframe(climbers[["rank", "delta", "title", "author", "price", "est_daily_sales"]], use_container_width=True)
            else:
                st.caption("Keine Aufsteiger verzeichnet.")
        with col_h2:
            st.markdown("#### ★ Neuzugänge in den Top 100")
            newcomers = df[df["delta"] == "NEU"].sort_values(by="rank")
            if not newcomers.empty:
                st.dataframe(newcomers[["rank", "title", "author", "format", "price", "est_daily_sales"]], use_container_width=True)
            else:
                st.caption("Keine Neuzugänge.")

# ----------------- TAB 6: EXPORT -----------------
with tab_export:
    st.subheader("💾 Export für Excel / Google Sheets")
    export_df = df.copy()
    export_df["opp_tags"] = export_df["opp_tags"].apply(lambda t: ", ".join(t))
    csv_bytes = export_df.to_csv(index=False).encode("utf-8")
    
    st.download_button(
        "📥 Vollständige Bestseller + BI Daten als CSV",
        data=csv_bytes,
        file_name=f"comic_bi_{selected_cat_key}_{scanned_at[:10]}.csv",
        mime="text/csv",
        use_container_width=True
    )
    st.dataframe(export_df, use_container_width=True)
