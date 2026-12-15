import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from extract_dictionary import parse_senses

def test_single_sense_with_tag():
    s = parse_senses("okkatta ላም {inkil}")
    assert s == [{"sense": 1, "afaa_xonso": "okkatta", "amharic": "ላም", "source_tag": "inkil"}]

def test_numbered_senses_split():
    s = parse_senses("1) masqala መስቀል፥ ምልክት {inkil} 2) tarpa አቋረጠ፥ ተሻገረ {sy}")
    assert [x["afaa_xonso"] for x in s] == ["masqala", "tarpa"] and s[1]["source_tag"] == "sy"

def test_multiple_tags_kept():
    assert parse_senses("kunda tappa ሰባ {inkil , his}")[0]["source_tag"] == "inkil,his"

def test_missing_amharic_is_preserved_not_invented():
    s = parse_senses("qinda")[0]
    assert s["amharic"] == "" and s["source_tag"] is None
