"""
Comic Radar OS - Trope Seed Builder (data_seeds_trope_builder.py)
Compact constructor used by the data_seeds_tropes_*.py files so each trope is one readable block.
Returns (trope_dict, enrichment_dict) in the same shapes as LANDMARK_TROPES / TROPE_ENRICHMENTS.
Case studies are well-known published works with their creators. No ASINs are typed by hand.
"""
import re


def _slug(name: str) -> str:
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", name.lower())).strip("-")


def T(name, category, role, intent, freq, desc, why, action, aliases, cases, signals=None,
      pairings=None, keywords=None, hook="", slug=None):
    """cases: list of (work, creator, detail)."""
    s = slug or _slug(name)
    trope = {
        "slug": s, "trope_name": name, "category": category, "narrative_role": role,
        "buyer_search_intent": intent, "frequency_score": int(freq), "kdp_safe": 1,
        "description": desc, "blurb_hook_example": hook,
        "recommended_pairings": pairings or [], "kdp_keywords": keywords or [],
    }
    enrichment = {
        "aliases": aliases or [], "why_it_pulls": why, "action_vector": action,
        "case_studies": [{"work": w, "creator": c, "detail": d} for (w, c, d) in cases],
        "title_signals": signals or [],
    }
    return s, trope, enrichment


def collect(entries):
    """Turns a list of T(...) results into (TROPES, ENRICHMENTS) dicts."""
    tropes, enrich = {}, {}
    for s, t, e in entries:
        tropes[s] = t
        enrich[s] = e
    return tropes, enrich


# Creators for case studies of the original seed tropes (whose case studies predate the creator field).
WORK_CREATORS = {
    "solo leveling": "Chugong / DUBU (Redice Studio)",
    "the beginning after the end": "TurtleMe / Fuyuki23",
    "dungeon crawler carl": "Matt Dinniman",
    "mob psycho 100": "ONE",
    "lore olympus": "Rachel Smythe",
    "kaguya-sama: love is war": "Aka Akasaka",
    "yona of the dawn": "Mizuho Kusanagi",
    "heartstopper": "Alice Oseman",
    "spy x family": "Tatsuya Endo",
    "uzumaki (junji ito)": "Junji Ito",
    "tomie (junji ito)": "Junji Ito",
    "at the mountains of madness (gou tanabe)": "Gou Tanabe (after H. P. Lovecraft)",
    "chainsaw man": "Tatsuki Fujimoto",
    "parasyte": "Hitoshi Iwaaki",
    "batman: year one": "Frank Miller / David Mazzucchelli",
    "the punisher": "Gerry Conway / John Romita Sr. (created)",
    "batman: the killing joke": "Alan Moore / Brian Bolland",
    "death note": "Tsugumi Ohba / Takeshi Obata",
    "ghost in the shell": "Masamune Shirow",
    "pluto (naoki urasawa)": "Naoki Urasawa",
    "akira": "Katsuhiro Otomo",
    "battle angel alita": "Yukito Kishiro",
    "dragon ball": "Akira Toriyama",
    "my hero academia": "Kohei Horikoshi",
    "jujutsu kaisen": "Gege Akutami",
    "hunter x hunter": "Yoshihiro Togashi",
    "one piece": "Eiichiro Oda",
    "smile (raina telgemeier)": "Raina Telgemeier",
    "yotsuba&!": "Kiyohiko Azuma",
    "frieren: beyond journey's end": "Kanehito Yamada / Tsukasa Abe",
    "berserk": "Kentaro Miura",
    "vinland saga": "Makoto Yukimura",
    "the guy she was interested in wasn't a guy at all": "Sumiko Arai",
    "ouran high school host club": "Bisco Hatori",
    "horimiya": "HERO / Daisuke Hagiwara",
    "bocchi the rock!": "Aki Hamaji",
    "nana (ai yazawa)": "Ai Yazawa",
    "bone (jeff smith)": "Jeff Smith",
    "amulet (kazu kibuishi)": "Kazu Kibuishi",
}
