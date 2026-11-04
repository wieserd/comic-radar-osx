"""
Unit tests for Hierarchical Comic Ontology Subsystem (db/db_comic_ontology.py)
"""
import pytest
from db.db_comic_ontology import (
    init_comic_ontology_tables,
    create_or_get_franchise,
    list_franchises,
    create_or_get_series,
    get_series_by_id,
    add_or_update_volume,
    list_volumes_for_series,
    add_or_update_edition,
    list_editions_for_volume,
    link_creator_to_series,
    get_creative_team_for_series,
    get_series_hierarchy,
    resolve_comic_identity,
    slugify
)


@pytest.fixture(autouse=True)
def setup_ontology_db():
    init_comic_ontology_tables()


def test_slugify():
    assert slugify("Lore Olympus: Volume One!") == "lore-olympus-volume-one"
    assert slugify("Heartstopper: A Graphic Novel") == "heartstopper-a-graphic-novel"
    assert slugify("") == "untitled"


def test_franchise_lifecycle():
    f = create_or_get_franchise(
        name="Lore Olympus Universe",
        publisher_name="Del Rey / Inklore",
        description="Greek mythology romance universe created by Rachel Smythe"
    )
    assert f["name"] == "Lore Olympus Universe"
    assert f["slug"] == "lore-olympus-universe"
    assert f["publisher_name"] == "Del Rey / Inklore"

    # Getting existing franchise returns identical row without duplicate insert
    f_same = create_or_get_franchise(name="Lore Olympus Universe")
    assert f_same["id"] == f["id"]

    franchises = list_franchises()
    assert any(x["slug"] == "lore-olympus-universe" for x in franchises)


def test_series_volumes_and_editions():
    # 1. Create franchise & series
    f = create_or_get_franchise("Lore Olympus Universe")
    series = create_or_get_series(
        title="Lore Olympus",
        franchise_id=f["id"],
        format_profile="webtoon_print",
        status="completed",
        target_audience="ya_na",
        primary_genre="Romance / Fantasy",
        synopsis="Persephone, young goddess of spring, arrives in Olympus."
    )
    assert series["id"] is not None
    assert series["franchise_id"] == f["id"]

    # 2. Add volumes
    vol1 = add_or_update_volume(
        series_id=series["id"],
        volume_number=1,
        title="Lore Olympus: Volume One",
        page_count=384,
        release_date="2021-11-02",
        isbn13="9780593356159",
        asin="0593356154"
    )
    assert vol1["volume_number"] == 1
    assert vol1["series_id"] == series["id"]

    vol2 = add_or_update_volume(
        series_id=series["id"],
        volume_number=2,
        title="Lore Olympus: Volume Two",
        page_count=368,
        release_date="2022-07-05",
        isbn13="9780593356173",
        asin="0593356170"
    )
    assert vol2["volume_number"] == 2

    # 3. Add editions to Volume 1
    pb_edition = add_or_update_edition(
        volume_id=vol1["id"],
        edition_type="paperback",
        price=16.99,
        binding="perfect_bound",
        color_mode="full_color",
        isbn13="9780593356159",
        asin="0593356154"
    )
    assert pb_edition["edition_type"] == "paperback"
    assert pb_edition["price"] == 16.99

    hc_edition = add_or_update_edition(
        volume_id=vol1["id"],
        edition_type="hardcover",
        price=26.99,
        binding="casebound",
        color_mode="full_color",
        isbn13="9780593356166",
        asin="0593356162"
    )
    assert hc_edition["edition_type"] == "hardcover"

    editions = list_editions_for_volume(vol1["id"])
    assert len(editions) >= 2


def test_creative_team_assignment():
    f = create_or_get_franchise("Lore Olympus Universe")
    series = create_or_get_series(title="Lore Olympus", franchise_id=f["id"])

    creator = link_creator_to_series(
        series_id=series["id"],
        creator_name="Rachel Smythe",
        role="writer_artist",
        credit_order=1
    )
    assert creator["creator_name"] == "Rachel Smythe"
    assert creator["role"] == "writer_artist"

    team = get_creative_team_for_series(series["id"])
    assert any(m["creator_name"] == "Rachel Smythe" for m in team)


def test_hierarchy_and_identity_resolution():
    f = create_or_get_franchise("Saga Universe", "Image Comics")
    series = create_or_get_series("Saga", franchise_id=f["id"], format_profile="standard_graphic_novel")
    vol1 = add_or_update_volume(
        series_id=series["id"],
        volume_number=1,
        title="Saga, Vol. 1",
        page_count=160,
        release_date="2012-10-10",
        isbn13="9781607066019",
        asin="1607066017"
    )
    add_or_update_edition(
        volume_id=vol1["id"],
        edition_type="paperback",
        price=9.99,
        isbn13="9781607066019",
        asin="1607066017"
    )
    link_creator_to_series(series["id"], "Brian K. Vaughan", role="writer", credit_order=1)
    link_creator_to_series(series["id"], "Fiona Staples", role="artist", credit_order=2)

    # 1. Full hierarchy check
    hierarchy = get_series_hierarchy(series["id"])
    assert hierarchy is not None
    assert hierarchy["title"] == "Saga"
    assert hierarchy["franchise"]["name"] == "Saga Universe"
    assert len(hierarchy["creative_team"]) >= 2
    assert len(hierarchy["volumes"]) >= 1
    assert len(hierarchy["volumes"][0]["editions"]) >= 1

    # 2. Identity resolution via ISBN13
    resolution_isbn = resolve_comic_identity("9781607066019")
    assert resolution_isbn is not None
    assert resolution_isbn["series"]["title"] == "Saga"
    assert resolution_isbn["matched_volume_number"] == 1
    assert resolution_isbn["matched_edition_type"] == "paperback"

    # 3. Identity resolution via ASIN
    resolution_asin = resolve_comic_identity("1607066017")
    assert resolution_asin is not None
    assert resolution_asin["series"]["title"] == "Saga"

    # 4. Unknown identifier returns None
    assert resolve_comic_identity("UNKNOWN_ASIN_999999") is None
