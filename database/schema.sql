PRAGMA foreign_keys=ON;
PRAGMA user_version=1;
CREATE TABLE metadata (
 key TEXT PRIMARY KEY, value TEXT NOT NULL
);
CREATE TABLE asset (
 path TEXT PRIMARY KEY, source_path TEXT NOT NULL, sha256 TEXT NOT NULL CHECK(length(sha256)=64),
 width INTEGER NOT NULL CHECK(width>0), height INTEGER NOT NULL CHECK(height>0)
);
CREATE TABLE rarity (
 id TEXT PRIMARY KEY, name_en TEXT NOT NULL, name_es TEXT NOT NULL,
 color TEXT NOT NULL, sort_order INTEGER NOT NULL UNIQUE
);
CREATE TABLE entity (
 id TEXT PRIMARY KEY, category TEXT NOT NULL CHECK(category IN ('characters','perks','items','addons','offerings')),
 role TEXT NOT NULL CHECK(role IN ('killer','survivor','both')),
 game_id TEXT, name_en TEXT NOT NULL, name_es TEXT NOT NULL, image_path TEXT NOT NULL REFERENCES asset(path),
 rarity_id TEXT REFERENCES rarity(id), item_type TEXT,
 eligible INTEGER NOT NULL CHECK(eligible IN (0,1)),
 character_owner_id TEXT REFERENCES entity(id) DEFERRABLE INITIALLY DEFERRED,
 power_id TEXT, source_path TEXT NOT NULL, name_source TEXT NOT NULL
);
CREATE INDEX entity_role_category ON entity(role,category,eligible);
CREATE INDEX entity_category_rarity ON entity(category,rarity_id);
CREATE INDEX entity_owner ON entity(character_owner_id,category);
CREATE INDEX entity_name_en ON entity(name_en COLLATE NOCASE);
CREATE INDEX entity_name_es ON entity(name_es COLLATE NOCASE);
CREATE TABLE alias (
 normalized_name TEXT NOT NULL, entity_id TEXT NOT NULL REFERENCES entity(id),
 PRIMARY KEY(normalized_name,entity_id)
) WITHOUT ROWID;
CREATE INDEX alias_by_entity ON alias(entity_id);
CREATE TABLE entity_variant (
 entity_id TEXT NOT NULL REFERENCES entity(id), image_path TEXT NOT NULL REFERENCES asset(path),
 kind TEXT NOT NULL, name_en TEXT NOT NULL, name_es TEXT NOT NULL,
 PRIMARY KEY(entity_id,image_path)
);
CREATE TABLE item_outcome (
 id TEXT PRIMARY KEY, family_id TEXT NOT NULL REFERENCES entity(id), rarity_id TEXT NOT NULL REFERENCES rarity(id),
 UNIQUE(family_id,rarity_id)
);
CREATE INDEX item_outcome_family ON item_outcome(family_id);
CREATE TABLE item_original (
 outcome_id TEXT NOT NULL REFERENCES item_outcome(id), original_id TEXT NOT NULL, game_id TEXT NOT NULL,
 name_en TEXT NOT NULL,name_es TEXT NOT NULL, PRIMARY KEY(outcome_id,original_id)
);
CREATE TABLE roulette_pool (
 role TEXT NOT NULL CHECK(role IN ('killer','survivor')), category TEXT NOT NULL, entity_id TEXT NOT NULL REFERENCES entity(id),
 PRIMARY KEY(role,category,entity_id)
) WITHOUT ROWID;
CREATE TABLE addon_compatibility (
 subject_id TEXT NOT NULL REFERENCES entity(id), addon_id TEXT NOT NULL REFERENCES entity(id),
 PRIMARY KEY(subject_id,addon_id)
) WITHOUT ROWID;
CREATE INDEX compatibility_reverse ON addon_compatibility(addon_id);
CREATE TABLE character_folder (
 character_id TEXT PRIMARY KEY REFERENCES entity(id), folder TEXT NOT NULL,
 photo_directory TEXT NOT NULL, perks_directory TEXT NOT NULL, addons_directory TEXT NOT NULL,
 addons_mode TEXT NOT NULL
);
CREATE VIEW v_entity AS
 SELECT e.*, r.name_es AS rarity_es, r.name_en AS rarity_en, r.color AS rarity_color
 FROM entity e LEFT JOIN rarity r ON r.id=e.rarity_id;
CREATE VIEW v_addon_compatibility AS
 SELECT c.subject_id, e.* FROM addon_compatibility c JOIN v_entity e ON e.id=c.addon_id;
CREATE VIEW v_item_outcomes AS
 SELECT o.id, o.family_id, o.rarity_id, e.name_en,e.name_es,e.image_path,r.color,r.name_es AS rarity_es
 FROM item_outcome o JOIN entity e ON e.id=o.family_id JOIN rarity r ON r.id=o.rarity_id;
