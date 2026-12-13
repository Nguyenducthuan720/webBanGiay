CREATE TABLE IF NOT EXISTS users (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name varchar(50) NOT NULL CHECK (btrim(name) <> ''),
  email text NOT NULL UNIQUE CHECK (email = lower(btrim(email))),
  password text NOT NULL,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL CHECK (btrim(name) <> ''),
  price integer NOT NULL CHECK (price >= 0),
  image text NOT NULL CHECK (btrim(image) <> ''),
  description text NOT NULL DEFAULT '',
  category text NOT NULL CHECK (btrim(category) <> ''),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
