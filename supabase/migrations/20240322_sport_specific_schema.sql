-- Créer la table sports (types de sports disponibles)
CREATE TABLE sports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  emoji TEXT,
  color TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Insérer les sports de base
INSERT INTO sports (name, emoji, color) VALUES
  ('natation', '🏊', 'blue'),
  ('escalade', '🧗', 'orange'),
  ('course', '🏃', 'green'),
  ('musculation', '💪', 'purple');

-- Créer la table exercises (catalogue d'exercices par sport)
CREATE TABLE exercises (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sport_id UUID REFERENCES sports(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  difficulty TEXT CHECK (difficulty IN ('facile', 'moyen', 'difficile')),
  default_reps INTEGER,
  default_rest_time INTERVAL,
  metadata JSONB, -- Pour données spécifiques (ex: type de nage, couleur de bloc, etc.)
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Insérer des exercices de base
INSERT INTO exercises (sport_id, name, description, difficulty, default_reps, metadata) VALUES
  ((SELECT id FROM sports WHERE name = 'natation'), 'Crawl', 'Nage crawl classique', 'moyen', 10, '{"type": "crawl", "distance_par_longueur": 25}'),
  ((SELECT id FROM sports WHERE name = 'natation'), 'Brasse', 'Nage brasse', 'facile', 8, '{"type": "brasse", "distance_par_longueur": 25}'),
  ((SELECT id FROM sports WHERE name = 'escalade'), 'Bloc jaune', 'Bloc d''escalade niveau jaune', 'facile', 1, '{"couleur": "jaune", "type": "bloc"}'),
  ((SELECT id FROM sports WHERE name = 'escalade'), 'Voie 6a', 'Voie d''escalade niveau 6a', 'moyen', 1, '{"niveau": "6a", "type": "voie"}'),
  ((SELECT id FROM sports WHERE name = 'course'), 'Course lente', ' footing tranquille', 'facile', null, '{"type": "footing"}'),
  ((SELECT id FROM sports WHERE name = 'musculation'), 'Pompes', 'Pompes classiques', 'moyen', 15, '{"type": "haut_du_corps", "muscles": ["pectoraux", "triceps"]}'),
  ((SELECT id FROM sports WHERE name = 'musculation'), 'Squats', 'Squats avec poids de corps', 'moyen', 20, '{"type": "bas_du_corps", "muscles": ["quadriceps", "fessiers"]}');

-- Créer la table sessions (sessions générales)
CREATE TABLE sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  sport_id UUID REFERENCES sports(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  duration INTERVAL,
  notes TEXT,
  metadata JSONB, -- Données spécifiques au sport (distance, dénivelé, etc.)
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Créer la table session_exercises (liaison sessions-exercices avec performances)
CREATE TABLE session_exercises (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  exercise_id UUID REFERENCES exercises(id) ON DELETE CASCADE,
  sets INTEGER, -- Nombre de séries
  reps INTEGER, -- Répétitions par série
  weight FLOAT, -- Poids utilisé (kg)
  rest_time INTERVAL, -- Temps de repos
  completed BOOLEAN DEFAULT false,
  notes TEXT,
  metadata JSONB, -- Données spécifiques (nb d'essais escalade, temps course, etc.)
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Politiques RLS
ALTER TABLE sports ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_exercises ENABLE ROW LEVEL SECURITY;

-- Politiques pour sports (lecture seule pour tous)
CREATE POLICY "Everyone can view sports" ON sports FOR SELECT USING (true);

-- Politiques pour exercises (lecture seule pour tous)
CREATE POLICY "Everyone can view exercises" ON exercises FOR SELECT USING (true);

-- Politiques pour sessions
CREATE POLICY "Users can view own sessions" ON sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own sessions" ON sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own sessions" ON sessions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own sessions" ON sessions FOR DELETE USING (auth.uid() = user_id);

-- Politiques pour session_exercises
CREATE POLICY "Users can view own session exercises" ON session_exercises FOR SELECT
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));
CREATE POLICY "Users can insert own session exercises" ON session_exercises FOR INSERT
  WITH CHECK (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));
CREATE POLICY "Users can update own session exercises" ON session_exercises FOR UPDATE
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));
CREATE POLICY "Users can delete own session exercises" ON session_exercises FOR DELETE
  USING (auth.uid() = (SELECT user_id FROM sessions WHERE id = session_id));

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

