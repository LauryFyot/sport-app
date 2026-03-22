-- ==========================================
-- DROP TABLES existantes pour ré-exécution
-- ==========================================
DROP TABLE IF EXISTS session_musculation_exercises CASCADE;
DROP TABLE IF EXISTS session_musculation CASCADE;
DROP TABLE IF EXISTS session_course CASCADE;
DROP TABLE IF EXISTS session_escalade_itineraires CASCADE;
DROP TABLE IF EXISTS session_escalade CASCADE;
DROP TABLE IF EXISTS session_natation_longueurs CASCADE;
DROP TABLE IF EXISTS session_natation CASCADE;
DROP TABLE IF EXISTS sessions CASCADE;

-- ==========================================
-- TABLE SESSIONS (Tronc commun)
-- ==========================================
CREATE TABLE sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  sport TEXT NOT NULL CHECK (sport IN ('natation', 'escalade', 'course', 'musculation')),
  date DATE NOT NULL,
  duration INTERVAL,
  notes TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================
-- NATATION
-- ==========================================
CREATE TABLE session_natation (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID UNIQUE REFERENCES sessions(id) ON DELETE CASCADE,
  total_metres INTEGER,
  total_longueurs INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE session_natation_longueurs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_natation_id UUID REFERENCES session_natation(id) ON DELETE CASCADE,
  numero INTEGER NOT NULL,
  nage TEXT NOT NULL CHECK (nage IN ('crawl', 'brasse', 'dos', 'papillon')),
  metres INTEGER,
  temps INTERVAL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================
-- ESCALADE
-- ==========================================
CREATE TABLE session_escalade (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID UNIQUE REFERENCES sessions(id) ON DELETE CASCADE,
  total_itineraires INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE session_escalade_itineraires (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_escalade_id UUID REFERENCES session_escalade(id) ON DELETE CASCADE,
  numero INTEGER NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('voie', 'bloc')),
  niveau TEXT,
  couleur TEXT,
  essais INTEGER,
  reussi BOOLEAN DEFAULT false,
  temps INTERVAL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================
-- COURSE
-- ==========================================
CREATE TABLE session_course (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID UNIQUE REFERENCES sessions(id) ON DELETE CASCADE,
  distance_km FLOAT,
  denivele_m INTEGER,
  vitesse_moyenne_kmh FLOAT,
  temps_total INTERVAL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================
-- MUSCULATION
-- ==========================================
CREATE TABLE session_musculation (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID UNIQUE REFERENCES sessions(id) ON DELETE CASCADE,
  total_exercices INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE session_musculation_exercises (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_musculation_id UUID REFERENCES session_musculation(id) ON DELETE CASCADE,
  numero INTEGER NOT NULL,
  exercice_name TEXT NOT NULL,
  series INTEGER,
  repetitions INTEGER,
  poids_kg FLOAT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================
-- POLITIQUES RLS
-- ==========================================
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_natation ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_natation_longueurs ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_escalade ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_escalade_itineraires ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_course ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_musculation ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_musculation_exercises ENABLE ROW LEVEL SECURITY;

-- Politiques pour sessions
CREATE POLICY "Users can view own sessions" ON sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own sessions" ON sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own sessions" ON sessions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own sessions" ON sessions FOR DELETE USING (auth.uid() = user_id);

-- Politiques pour session_natation
CREATE POLICY "Users can view own session_natation" ON session_natation FOR SELECT
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));
CREATE POLICY "Users can insert own session_natation" ON session_natation FOR INSERT
  WITH CHECK (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));
CREATE POLICY "Users can update own session_natation" ON session_natation FOR UPDATE
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));
CREATE POLICY "Users can delete own session_natation" ON session_natation FOR DELETE
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));

-- Politiques pour session_natation_longueurs
CREATE POLICY "Users can view own session_natation_longueurs" ON session_natation_longueurs FOR SELECT
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = (SELECT session_id FROM session_natation WHERE id = session_natation_id)));
CREATE POLICY "Users can insert own session_natation_longueurs" ON session_natation_longueurs FOR INSERT
  WITH CHECK (auth.uid() = (SELECT user_id FROM sessions WHERE id = (SELECT session_id FROM session_natation WHERE id = session_natation_id)));
CREATE POLICY "Users can update own session_natation_longueurs" ON session_natation_longueurs FOR UPDATE
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = (SELECT session_id FROM session_natation WHERE id = session_natation_id)));
CREATE POLICY "Users can delete own session_natation_longueurs" ON session_natation_longueurs FOR DELETE
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = (SELECT session_id FROM session_natation WHERE id = session_natation_id)));

-- Politiques pour session_escalade
CREATE POLICY "Users can view own session_escalade" ON session_escalade FOR SELECT
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));
CREATE POLICY "Users can insert own session_escalade" ON session_escalade FOR INSERT
  WITH CHECK (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));
CREATE POLICY "Users can update own session_escalade" ON session_escalade FOR UPDATE
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));
CREATE POLICY "Users can delete own session_escalade" ON session_escalade FOR DELETE
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));

-- Politiques pour session_escalade_itineraires
CREATE POLICY "Users can view own session_escalade_itineraires" ON session_escalade_itineraires FOR SELECT
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = (SELECT session_id FROM session_escalade WHERE id = session_escalade_id)));
CREATE POLICY "Users can insert own session_escalade_itineraires" ON session_escalade_itineraires FOR INSERT
  WITH CHECK (auth.uid() = (SELECT user_id FROM sessions WHERE id = (SELECT session_id FROM session_escalade WHERE id = session_escalade_id)));
CREATE POLICY "Users can update own session_escalade_itineraires" ON session_escalade_itineraires FOR UPDATE
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = (SELECT session_id FROM session_escalade WHERE id = session_escalade_id)));
CREATE POLICY "Users can delete own session_escalade_itineraires" ON session_escalade_itineraires FOR DELETE
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = (SELECT session_id FROM session_escalade WHERE id = session_escalade_id)));

-- Politiques pour session_course
CREATE POLICY "Users can view own session_course" ON session_course FOR SELECT
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));
CREATE POLICY "Users can insert own session_course" ON session_course FOR INSERT
  WITH CHECK (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));
CREATE POLICY "Users can update own session_course" ON session_course FOR UPDATE
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));
CREATE POLICY "Users can delete own session_course" ON session_course FOR DELETE
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));

-- Politiques pour session_musculation
CREATE POLICY "Users can view own session_musculation" ON session_musculation FOR SELECT
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));
CREATE POLICY "Users can insert own session_musculation" ON session_musculation FOR INSERT
  WITH CHECK (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));
CREATE POLICY "Users can update own session_musculation" ON session_musculation FOR UPDATE
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));
CREATE POLICY "Users can delete own session_musculation" ON session_musculation FOR DELETE
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));

-- Politiques pour session_musculation_exercises
CREATE POLICY "Users can view own session_musculation_exercises" ON session_musculation_exercises FOR SELECT
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = (SELECT session_id FROM session_musculation WHERE id = session_musculation_id)));
CREATE POLICY "Users can insert own session_musculation_exercises" ON session_musculation_exercises FOR INSERT
  WITH CHECK (auth.uid() = (SELECT user_id FROM sessions WHERE id = (SELECT session_id FROM session_musculation WHERE id = session_musculation_id)));
CREATE POLICY "Users can update own session_musculation_exercises" ON session_musculation_exercises FOR UPDATE
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = (SELECT session_id FROM session_musculation WHERE id = session_musculation_id)));
CREATE POLICY "Users can delete own session_musculation_exercises" ON session_musculation_exercises FOR DELETE
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = (SELECT session_id FROM session_musculation WHERE id = session_musculation_id)));

-- Table des profils utilisateurs
CREATE TABLE profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  status TEXT,
  age INTEGER,
  weight INTEGER,
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Politique consolidée pour couvrir SELECT/INSERT/UPDATE/DELETE.
-- Cette règle évite la violation "new row violates row-level security policy".
CREATE POLICY "Users can manage own profile" ON profiles FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Si tu veux, tu peux supprimer les anciennes policies précédentes et garder uniquement celle-ci.

